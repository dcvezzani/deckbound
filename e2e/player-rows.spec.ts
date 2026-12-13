import { test, expect, type Page } from '@playwright/test';
import { newPlayer, createTable, PHONE } from './helpers';
import { settle } from './table-helpers';

// player-rows-follow-compact e2e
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

test('a by-player spread that is not compact shows its cards side by side at full size, its header clear (phone)', async ({
  browser,
}) => {
  const { ctx, page: dave } = await newPlayer(browser, 'Dave', PHONE);
  const name = `Rows ${Date.now() % 100000}`;
  const s = await call(dave, 'POST', '/api/setups', { name });
  await call(dave, 'POST', `/api/setups/${s.id}/save`, {
    content: {
      name,
      players: { min: 1, max: 4 },
      slots: [{ id: 's1', label: 'Deck', defaultDeckId: 'builtin-standard-52' }],
      homes: { s1: 'stock' },
      zones: [
        { key: 'stock', name: 'Stock', layout: 'pile' },
        { key: 'ch', name: 'Character', layout: 'spread', width: 'fit', perSeat: true, up: 2 },
        { key: 'p1', name: 'P1', layout: 'column', perSeat: true, compact: true, up: 1 },
      ],
      counters: [],
      areas: [
        { name: 'Main', zones: [{ key: 'stock' }] },
        {
          name: 'Characters',
          zones: [
            { key: 'ch', copies: 'all' },
            { key: 'p1', copies: 'all' },
          ],
        },
      ],
    },
  });
  await createTable(dave, name);
  await dave.goto(`/setups/${s.id}`);
  await dave.getByRole('button', { name: 'Use at my table' }).click();
  dave.once('dialog', (d) => d.accept());
  await dave.getByRole('dialog').getByRole('button', { name: 'Apply', exact: true }).click();
  await expect(dave.getByRole('dialog')).toHaveCount(0);
  await settle(dave);
  await dave
    .getByRole('navigation', { name: 'Areas' })
    .locator('.dk-tab[aria-pressed]', { hasText: 'Characters' })
    .click();
  const row = dave.getByRole('group', { name: "Dave's zones" });
  const ch = row.getByRole('region', { name: "Dave's Character" });
  await expect(ch).not.toHaveClass(/compact/);
  await expect(row.getByRole('region', { name: "Dave's P1" })).toHaveClass(/compact/);
  const cards = ch.locator('[data-h]');
  await expect(cards).toHaveCount(2);
  await settle(dave);
  const [a, b] = [(await cards.nth(0).boundingBox())!, (await cards.nth(1).boundingBox())!];
  expect(a.width).toBeGreaterThan(45); // full size, not the compact 34 px
  expect(Math.abs(b.x - a.x)).toBeGreaterThanOrEqual(a.width * 0.9); // side by side, not stacked
  const nameBox = (await ch.locator('.dk-zh b').boundingBox())!;
  const countBox = (await ch.locator('.dk-zh > span').first().boundingBox())!;
  expect(countBox.x).toBeGreaterThanOrEqual(nameBox.x + nameBox.width - 0.5);
  await ctx.close();
});
