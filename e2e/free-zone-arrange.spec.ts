import { test, expect, type Page } from '@playwright/test';
import { newPlayer, createTable, PHONE } from './helpers';
import { settle, stripCenters, lastLog, touchPath, line } from './table-helpers';

// free-zone-arrange e2e
const call = (page: Page, method: string, url: string, body: unknown) =>
  page.evaluate(
    async ({ method, url, body }) => {
      const r = await fetch(url, {
        method,
        headers: {
          authorization: `Bearer ${sessionStorage.getItem('vct.token')}`,
          'content-type': 'application/json',
        },
        body: JSON.stringify(body),
      });
      return r.json();
    },
    { method, url, body },
  );

/** A table with Stock, an empty free Pyramid and a spread Row (one card). */
async function table(browser: import('@playwright/test').Browser, snap?: 'off' | 'cards' | 'grid') {
  const { ctx, page } = await newPlayer(browser, 'Dave', PHONE);
  const name = `Free ${Date.now() % 100000}`;
  const s = await call(page, 'POST', '/api/setups', { name });
  await call(page, 'POST', `/api/setups/${s.id}/save`, {
    content: {
      name,
      players: { min: 1, max: 4 },
      slots: [{ id: 's1', label: 'Deck', defaultDeckId: 'builtin-standard-52' }],
      homes: { s1: 'stock' },
      zones: [
        { key: 'stock', name: 'Stock', layout: 'pile' },
        { key: 'pyr', name: 'Pyramid', layout: 'free', ...(snap ? { snap } : {}) },
        { key: 'row', name: 'Row', layout: 'spread', up: 1 },
      ],
      counters: [],
    },
  });
  await createTable(page, name);
  await page.goto(`/setups/${s.id}`);
  await page.getByRole('button', { name: 'Use at my table' }).click();
  page.once('dialog', (d) => d.accept());
  await page.getByRole('dialog').getByRole('button', { name: 'Apply', exact: true }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await settle(page);
  return { ctx, page };
}

const freeBox = async (page: Page) => (await page.getByTestId('row-Pyramid').boundingBox())!;
const pyramidCards = (page: Page) => page.getByTestId('row-Pyramid').locator('.dk-fslot');

/** Carries the Stock's top card to (x, y) and, before letting go, runs `check`. */
async function carry(page: Page, x: number, y: number, check?: () => Promise<void>) {
  const s = (await page.getByTestId('pile-Stock').boundingBox())!;
  const a = { x: s.x + s.width / 2, y: s.y + s.height / 2 };
  const cdp = await touchPath(page, [a, ...line({ x: a.x + 6, y: a.y + 30 }, { x, y }, 14)], {
    release: false,
  });
  await expect(page.getByTestId('drag-ghost')).toBeVisible();
  if (check) await check();
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await settle(page);
}

/** Carries three cards to spread-out spots in Pyramid. */
async function layThree(page: Page) {
  const box = await freeBox(page);
  for (const [fx, fy] of [
    [0.15, 0.45],
    [0.45, 0.7],
    [0.8, 0.55],
  ])
    await carry(page, box.x + box.width * fx, box.y + box.height * fy);
  await expect(pyramidCards(page)).toHaveCount(3);
}

/** Taps each card in the free zone, one at a time (not a double tap). */
async function pickAll(page: Page, testId: string) {
  for (const c of await stripCenters(page, testId)) {
    await page.touchscreen.tap(c.x, c.y);
    await page.waitForTimeout(450);
  }
}

test('a card carried past a free zone’s edge lands inside, on the outline shown (phone)', async ({
  browser,
}) => {
  const { ctx, page } = await table(browser, 'off');
  const box = await freeBox(page);
  // positions are compared within the zone's box, measured each time (the board may scroll a little meanwhile)
  type Box = { x: number; y: number; width: number; height: number };
  let outline: Box | null = null;
  let during: Box | null = null;
  await carry(page, box.x + box.width - 4, box.y + box.height * 0.6, async () => {
    const o = page.getByTestId('drop-outline');
    await expect(o).toHaveCount(1);
    // the last finger move may still be rendering: read once the outline stops moving
    let last = '';
    await expect
      .poll(async () => {
        const now = JSON.stringify(await o.boundingBox());
        const still = now === last;
        last = now;
        return still;
      })
      .toBe(true);
    outline = await o.boundingBox();
    during = await freeBox(page);
  });
  const o = outline!;
  const b1 = during!;
  expect(o.x + o.width).toBeLessThanOrEqual(b1.x + b1.width + 0.5);
  expect(o.y + o.height).toBeLessThanOrEqual(b1.y + b1.height + 0.5);
  await expect(pyramidCards(page)).toHaveCount(1);
  await expect(page.getByTestId('drop-outline')).toHaveCount(0);
  const landed = (await pyramidCards(page).last().locator('.card').boundingBox())!;
  const b2 = await freeBox(page);
  expect(Math.abs(landed.x - b2.x - (o.x - b1.x))).toBeLessThan(2);
  expect(Math.abs(landed.y - b2.y - (o.y - b1.y))).toBeLessThan(2);
  await ctx.close();
});

test('snapping to a card lines it up with a guide; a zone set to Cards and grid shows dots and lands on them (phone)', async ({
  browser,
}) => {
  const { ctx, page } = await table(browser, 'grid');
  const box = await freeBox(page);
  await carry(page, box.x + box.width * 0.2, box.y + box.height * 0.6);
  const first = (await pyramidCards(page).first().locator('.card').boundingBox())!;
  const cardH = first.height;
  // the finger sits below the ghost's card: aim the card's top 5px below the first card's top, well to the right
  const fy = first.y + 5 + (96 / (64 * 1.4)) * cardH;
  await carry(page, box.x + box.width * 0.75, fy, async () => {
    await expect(page.getByTestId('snap-guide').first()).toBeVisible();
    expect(await page.locator('.dk-gdot').count()).toBeGreaterThan(4);
  });
  const landed = (await pyramidCards(page).last().locator('.card').boundingBox())!;
  expect(Math.abs(landed.y - first.y)).toBeLessThan(1.5);
  // across, no card is near: it sits on the half-card grid
  const step = first.width / 2;
  const off = (landed.x - box.x) / step;
  expect(Math.abs(off - Math.round(off))).toBeLessThan(0.05);
  await ctx.close();
});

test('Align lines up and spaces selected free-zone cards; no Align across zones (phone)', async ({
  browser,
}) => {
  const { ctx, page } = await table(browser, 'off');
  await layThree(page);
  await pickAll(page, 'row-Pyramid');
  await expect(page.getByTestId('selection-count')).toContainText('3');
  await page.getByRole('button', { name: 'Align', exact: true }).click();
  const panel = page.getByRole('group', { name: 'Align' });
  await panel.getByRole('button', { name: 'Bottom' }).click();
  await settle(page);
  const tops = async () =>
    Promise.all([0, 1, 2].map(async (i) => (await pyramidCards(page).nth(i).boundingBox())!.y));
  await expect.poll(async () => new Set((await tops()).map((t) => Math.round(t))).size).toBe(1);
  const lefts = async () =>
    (await Promise.all([0, 1, 2].map(async (i) => (await pyramidCards(page).nth(i).boundingBox())!.x))).sort(
      (a, b) => a - b,
    );
  const before = await lefts();
  // spread them out, then even the gaps
  await panel.getByRole('button', { name: 'Right' }).click();
  await settle(page);
  await expect.poll(async () => new Set((await lefts()).map((t) => Math.round(t))).size).toBe(1);
  expect((await lefts())[0]).toBeCloseTo(before[2], 0);
  await panel.getByRole('button', { name: 'Close Align' }).click();
  await page.getByRole('button', { name: 'Clear', exact: true }).click();
  expect(await lastLog(page)).toContain('Dave aligned 3 cards in Pyramid');
  await ctx.close();
});

test('Space across evens the gaps; Align is not offered across zones (phone)', async ({ browser }) => {
  const { ctx, page } = await table(browser, 'off');
  await layThree(page);
  await pickAll(page, 'row-Pyramid');
  await page.getByRole('button', { name: 'Align', exact: true }).click();
  const panel = page.getByRole('group', { name: 'Align' });
  await panel.getByRole('button', { name: 'Space across' }).click();
  await settle(page);
  const xs = (
    await Promise.all([0, 1, 2].map(async (i) => (await pyramidCards(page).nth(i).boundingBox())!.x))
  ).sort((a, b) => a - b);
  expect(Math.abs(xs[1] - xs[0] - (xs[2] - xs[1]))).toBeLessThan(1.5);
  await panel.getByRole('button', { name: 'Close Align' }).click();
  // a card from Row joins the selection: no Align
  await page.getByTestId('row-Row').evaluate((el) => el.scrollIntoView({ block: 'center' }));
  const [r] = await stripCenters(page, 'row-Row');
  await page.touchscreen.tap(r.x, r.y);
  await expect(page.getByTestId('selection-count')).toContainText('4');
  await expect(page.getByRole('button', { name: 'Align', exact: true })).toHaveCount(0);
  await page.getByRole('button', { name: 'Clear', exact: true }).click();
  expect(await lastLog(page)).toContain('Dave spaced 3 cards in Pyramid');
  await ctx.close();
});
