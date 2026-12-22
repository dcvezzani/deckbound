import { expect, type Browser, type Page } from '@playwright/test';
import { newPlayer, createTable, PHONE } from './helpers';
import { settle, stripCenters, touchPath, line } from './table-helpers';

// free-zone-arrange / free-zone-group-tools e2e helpers
export const call = (page: Page, method: string, url: string, body: unknown) =>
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
export async function table(browser: Browser, snap?: 'off' | 'cards' | 'grid') {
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

export const freeBox = async (page: Page) => (await page.getByTestId('row-Pyramid').boundingBox())!;
export const pyramidCards = (page: Page) => page.getByTestId('row-Pyramid').locator('.dk-fslot');

/** Carries the Stock's top card to (x, y) and, before letting go, runs `check`. */
export async function carry(page: Page, x: number, y: number, check?: () => Promise<void>) {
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
export async function layThree(page: Page) {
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
export async function pickAll(page: Page, testId: string) {
  for (const c of await stripCenters(page, testId)) {
    await page.touchscreen.tap(c.x, c.y);
    await page.waitForTimeout(450);
  }
}
