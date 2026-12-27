import { expect, type Page } from '@playwright/test';

/** Creates and saves a deck through the API from inside the page (uses the tab's token). */
export async function makeDeck(
  page: Page,
  name: string,
  cards: { name: string; count: number; metadata?: Record<string, unknown>; frontImageId?: string }[],
) {
  return page.evaluate(
    async ({ name, cards }) => {
      const h = {
        authorization: `Bearer ${sessionStorage.getItem('vct.token')}`,
        'content-type': 'application/json',
      };
      const d = await (
        await fetch('/api/decks', { method: 'POST', headers: h, body: JSON.stringify({ name }) })
      ).json();
      await fetch(`/api/decks/${d.id}/draft/ops`, {
        method: 'POST',
        headers: h,
        body: JSON.stringify({ ops: cards.map((c) => ({ op: 'add', card: { metadata: {}, ...c } })) }),
      });
      await fetch(`/api/decks/${d.id}/save`, { method: 'POST', headers: h, body: '{}' });
      return d.id as string;
    },
    { name, cards },
  );
}

export type Pt = { x: number; y: number };

/** Synthetic touch gestures through CDP (Playwright has no touch-move API). */
export async function touchPath(
  page: Page,
  points: Pt[],
  opts: { stepMs?: number; holdMs?: number; release?: boolean } = {},
) {
  const cdp = await page.context().newCDPSession(page);
  const step = opts.stepMs ?? 20;
  await cdp.send('Input.dispatchTouchEvent', {
    type: 'touchStart',
    touchPoints: [{ x: points[0].x, y: points[0].y }],
  });
  if (opts.holdMs) await page.waitForTimeout(opts.holdMs);
  for (const p of points.slice(1)) {
    await page.waitForTimeout(step);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: p.x, y: p.y }] });
  }
  if (opts.release !== false) {
    await page.waitForTimeout(step);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  }
  return cdp;
}

/** Interpolated points between a and b. */
export function line(a: Pt, b: Pt, n = 8): Pt[] {
  return Array.from({ length: n + 1 }, (_, i) => ({
    x: a.x + ((b.x - a.x) * i) / n,
    y: a.y + ((b.y - a.y) * i) / n,
  }));
}

/** For each card in a row, a point where that card is visibly on top (what a finger would tap). */
/** Waits until card movement animations (FLIP / transitions) have finished, ignoring labels and toasts. */
export async function settle(page: Page) {
  await page.waitForFunction(
    () =>
      document
        .getAnimations()
        .filter((a) => a.playState === 'running')
        .filter((a) => {
          const t = (a.effect as KeyframeEffect | null)?.target as Element | null;
          return !!t && !!t.closest('[data-h]') && !t.closest('.actor-float');
        }).length === 0,
    undefined,
    { timeout: 5000 },
  );
  await page.waitForTimeout(160); // CSS transitions on transform
}

export async function stripCenters(page: Page, testId: string): Promise<Pt[]> {
  await settle(page);
  return page.getByTestId(testId).evaluate((row) => {
    const cards = [...row.querySelectorAll<HTMLElement>('[data-h]')];
    return cards.map((c) => {
      const r = c.getBoundingClientRect();
      // scan rows; tap the middle of the widest visible horizontal run of this card
      let best: { x: number; y: number; w: number } = { x: -1, y: -1, w: 0 };
      for (let fy = 0.85; fy >= 0.35; fy -= 0.05) {
        const y = r.top + r.height * fy;
        if (y < 2 || y > window.innerHeight - 2) continue;
        let runStart: number | null = null;
        for (let x = Math.max(2, r.left); x <= Math.min(window.innerWidth - 2, r.right) + 1; x += 1) {
          const on =
            x <= Math.min(window.innerWidth - 2, r.right) &&
            document.elementFromPoint(x, y)?.closest<HTMLElement>('[data-h]') === c;
          if (on && runStart === null) runStart = x;
          if (!on && runStart !== null) {
            const w = x - 1 - runStart;
            if (w > best.w) best = { x: runStart + w / 2, y, w };
            runStart = null;
          }
        }
      }
      return { x: best.x, y: best.y };
    });
  });
}

export async function handles(page: Page, testId: string): Promise<string[]> {
  return page
    .getByTestId(testId)
    .locator('[data-h]')
    .evaluateAll((els) => els.map((e) => (e as HTMLElement).dataset.h!));
}

export async function lastLog(page: Page) {
  await page.getByRole('button', { name: 'Log', exact: true }).click();
  const t = await page.getByLabel('Table log').locator('li').first().innerText();
  await page.getByRole('button', { name: 'Log', exact: true }).click();
  return t;
}

export async function expectToast(page: Page, text: string | RegExp) {
  await expect(page.locator('.toast').filter({ hasText: text })).toBeVisible();
}

/** private-starter-card: deletes every private card the player has (a new deck starts with the starter card). */
export async function dropPrivateCards(page: Page) {
  await page.evaluate(async () => {
    const headers = { authorization: `Bearer ${sessionStorage.getItem('vct.token')}` };
    const deck = await (await fetch('/api/private-deck', { headers })).json();
    for (const c of deck.cards as { id: string }[])
      await fetch(`/api/private-deck/cards/${c.id}?confirm=1`, { method: 'DELETE', headers });
  });
}

/** fading-player-markers: opens Info and picks an item from its Leave table ring (Decks, Settings, Show markers). */
export async function infoRing(page: Page, item: string) {
  await page.getByRole('button', { name: 'Info', exact: true }).click();
  const leave = page.getByRole('button', { name: 'Leave table' });
  await leave.scrollIntoViewIfNeeded();
  const b = (await leave.boundingBox())!;
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
  await page.mouse.down();
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2 - 30, { steps: 4 });
  await page.mouse.up();
  await page.getByRole('menu', { name: 'Table actions' }).getByRole('menuitem', { name: item }).click();
}

/** zone-library-groups: press a zone selection bar action, through More… when the bar is compact (phone). */
export async function barAction(page: Page, name: string) {
  const bar = page.getByRole('toolbar', { name: 'Zone selection' });
  if (await bar.getByRole('button', { name, exact: true }).count()) {
    await bar.getByRole('button', { name, exact: true }).click();
    return;
  }
  await bar.getByRole('button', { name: 'More…' }).click();
  await page.getByRole('dialog').getByRole('button', { name, exact: true }).click();
}
