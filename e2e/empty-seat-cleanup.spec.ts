import { test, expect, type Page } from '@playwright/test';
import { newPlayer, createTable, joinTable, PHONE } from './helpers';
import { expectToast, settle, touchPath } from './table-helpers';

// empty-seat-cleanup e2e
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

test('Bill is kicked with his private cards; his seat still holds a card in Characters › P1, so it keeps a row and the seat count names the zone; Alex clears it to Stock and the row goes', async ({
  browser,
}) => {
  test.setTimeout(90_000);
  const { ctx: c1, page: alex } = await newPlayer(browser, 'Alex', PHONE);
  const { ctx: c2, page: bill } = await newPlayer(browser, 'Bill');
  const name = `Bill seat ${Date.now() % 100000}`;
  const s = await call(alex, 'POST', '/api/setups', { name });
  await call(alex, 'POST', `/api/setups/${s.id}/save`, {
    content: {
      name,
      players: { min: 1, max: 4 },
      slots: [{ id: 's1', label: 'Deck', defaultDeckId: 'builtin-standard-52' }],
      homes: { s1: 'stock' },
      zones: [
        { key: 'stock', name: 'Stock', layout: 'pile' },
        { key: 'p1', name: 'P1', layout: 'spread', perSeat: true, down: 1 },
        { key: 'pv', name: 'Private cards', layout: 'pile', perSeat: true, private: true },
      ],
      counters: [],
      areas: [
        { name: 'Main', zones: [{ key: 'stock' }] },
        { name: 'Characters', zones: [{ key: 'p1', copies: 'all' }] },
        { name: 'Private', zones: [{ key: 'pv', copies: 'all' }], private: true },
      ],
    },
  });
  await createTable(alex, name, { seats: '2' });
  await joinTable(bill, name);
  await alex.goto(`/setups/${s.id}`);
  await alex.getByRole('button', { name: 'Use at my table' }).click();
  alex.once('dialog', (d) => d.accept());
  await alex.getByRole('dialog').getByRole('button', { name: 'Apply', exact: true }).click();
  await expect(alex.getByRole('dialog')).toHaveCount(0);
  await settle(alex);
  const tab = (t: string) =>
    alex.getByRole('navigation', { name: 'Areas' }).locator('.dk-tab[aria-pressed]', { hasText: t });
  await tab('Characters').click();
  const billRow = alex.getByRole('group', { name: "Bill's zones" });
  await expect(billRow).toBeVisible();

  // kick Bill, private cards too
  const box0 = (await alex.getByTestId('seat-Bill').boundingBox())!;
  await touchPath(alex, [{ x: box0.x + box0.width / 2, y: box0.y + box0.height / 2 }], { holdMs: 750 });
  await alex
    .getByRole('dialog', { name: "Bill's menu" })
    .getByRole('button', { name: 'Remove from the table' })
    .click();
  const box = alex.getByLabel('Also remove their private cards');
  await expect(box).toBeChecked();
  await alex.getByRole('button', { name: 'Remove Bill' }).click();
  await expect(alex.getByTestId('seat-Bill')).toHaveCount(0);
  // his seat still holds his P1 card: the row stays
  await expect(billRow).toBeVisible();

  // lowering the seat count is refused, naming the zone
  await alex.getByRole('button', { name: 'Table settings' }).click();
  await alex.locator('#sseats').selectOption('1');
  await expectToast(alex, "Bill's seat still holds cards in Characters › P1");
  // clear Bill's seat to Stock
  const seat = alex.getByRole('group', { name: "Bill's seat" });
  await expect(seat).toContainText("Bill's seat holds 1 card");
  await seat.getByLabel("Clear Bill's seat to").selectOption({ label: 'Stock' });
  alex.once('dialog', (d) => d.accept());
  await seat.getByRole('button', { name: 'Clear' }).click();
  await expect(seat).toHaveCount(0);
  await alex.locator('#sseats').selectOption('1');
  await expect(alex.locator('#sseats')).toHaveValue('1');
  await alex.keyboard.press('Escape');
  await expect(billRow).toHaveCount(0);
  await Promise.all([c1, c2].map((c) => c.close()));
});
