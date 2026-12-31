import { test, expect, type Page } from '@playwright/test';
import { PHONE, createTable, newPlayer } from './helpers';

const zone = (p: Page, name: string) => p.getByRole('region', { name, exact: true });
const box = async (p: Page, name: string) => (await zone(p, name).boundingBox())!;
/** How many rows a zone's dice are in. */
const rows = (p: Page, name: string) =>
  zone(p, name)
    .locator('[data-die]')
    .evaluateAll((els) => new Set(els.map((e) => Math.round(e.getBoundingClientRect().top))).size);
const beside = async (p: Page, a: string, b: string) => {
  const [x, y] = [await box(p, a), await box(p, b)];
  return Math.abs(x.y - y.y) < 2 && y.x >= x.x + x.width;
};
const below = async (p: Page, a: string, b: string) => {
  const [x, y] = [await box(p, a), await box(p, b)];
  return y.y >= x.y + x.height;
};
const sideways = (p: Page) =>
  p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

async function add(p: Page, name: string, kind: string, dice = 0) {
  await p.getByRole('button', { name: '+ Add zone' }).click();
  await p.locator('#dk-zn').fill(name);
  await p.locator('#dk-zl').selectOption(kind);
  if (dice) {
    await p.getByRole('checkbox', { name: /^Compact/ }).check();
    // (a new dice zone starts with 2 d6)
    for (let n = 2; n < dice; n++) await p.getByRole('button', { name: 'More d6' }).click();
  }
  await p.getByRole('button', { name: 'Add', exact: true }).click();
  await expect(p.getByTestId('zone-added')).toContainText('Added');
  await p.getByRole('dialog').getByRole('button', { name: 'Done', exact: true }).click();
}
const edit = (p: Page) => p.getByRole('button', { name: 'Edit', exact: true }).click();
async function done(p: Page) {
  await p.getByRole('button', { name: 'Done', exact: true }).first().click();
  // (the board is laid out again once the server says editing is over)
  await expect(p.locator('.dk-zx')).toHaveCount(0);
}
async function change(p: Page, name: string, how: () => Promise<unknown>) {
  await p.getByRole('button', { name: `Edit ${name}`, exact: true }).click();
  await how();
  await p.getByRole('dialog').getByRole('button', { name: 'Save', exact: true }).click();
  await expect(p.getByRole('dialog')).toHaveCount(0);
}

test('dice-fill-space: compact dice wrap beside the piles before them; alone, wide, many dice and Start a new row', async ({
  browser,
}) => {
  const { ctx, page } = await newPlayer(browser, 'Dave', PHONE);
  await createTable(page, 'Fill table', { deck: 'builtin-standard-52' });
  await edit(page);
  await add(page, 'Notes', 'text'); // takes a whole line
  await add(page, 'Loot', 'pile');
  await add(page, 'Heap', 'pile');
  await add(page, 'Dice', 'dice', 7);
  await add(page, 'Spread', 'spread');
  // while editing, the buttons keep their room
  const buttons = zone(page, 'Dice').locator('.dk-zx');
  const [z, b] = [await box(page, 'Dice'), (await buttons.boundingBox())!];
  expect(b.x + b.width).toBeLessThanOrEqual(z.x + z.width);
  await expect.poll(() => sideways(page)).toBeLessThanOrEqual(0);
  await done(page);

  // beside two piles, 3 or more in a row, with Roll and the name in the header
  await expect.poll(() => beside(page, 'Loot', 'Heap')).toBe(true);
  await expect.poll(() => beside(page, 'Heap', 'Dice')).toBe(true);
  await expect.poll(() => rows(page, 'Dice')).toBeGreaterThan(1);
  await expect.poll(() => rows(page, 'Dice')).toBeLessThanOrEqual(3);
  await expect.poll(() => below(page, 'Dice', 'Spread')).toBe(true);
  const roll = (await zone(page, 'Dice').getByRole('button', { name: 'Roll all' }).boundingBox())!;
  const dice = await box(page, 'Dice');
  expect(roll.x + roll.width).toBeLessThanOrEqual(dice.x + dice.width);
  expect((await zone(page, 'Dice').locator('.dk-zh > b').boundingBox())!.width).toBeGreaterThan(20);
  const die = (await zone(page, 'Dice').locator('[data-die]').first().boundingBox())!;
  expect(die.width).toBeGreaterThanOrEqual(36);
  await expect.poll(() => sideways(page)).toBeLessThanOrEqual(0);

  // a wide screen has room for all of them in one row
  await page.setViewportSize({ width: 1200, height: 800 });
  await expect.poll(() => beside(page, 'Heap', 'Dice')).toBe(true);
  await expect.poll(() => rows(page, 'Dice')).toBe(1);
  // and the zone is no wider than its dice need
  expect((await box(page, 'Dice')).width).toBeLessThan(330);
  await page.setViewportSize(PHONE.viewport!);

  // Start a new row keeps it on its own line, in one row
  await edit(page);
  const newRow = () => page.getByRole('checkbox', { name: /^Start a new/ });
  await change(page, 'Dice', () => newRow().check());
  await done(page);
  await expect.poll(() => below(page, 'Heap', 'Dice')).toBe(true);
  await expect.poll(() => rows(page, 'Dice')).toBe(1);

  // 10 dice are not squeezed beside the piles
  await edit(page);
  await change(page, 'Dice', async () => {
    await newRow().uncheck();
    for (let n = 7; n < 10; n++) await page.getByRole('button', { name: 'More d6' }).click();
  });
  await done(page);
  await expect.poll(() => below(page, 'Heap', 'Dice')).toBe(true);
  await expect.poll(() => rows(page, 'Dice')).toBe(2);
  await expect.poll(() => sideways(page)).toBeLessThanOrEqual(0);

  // dice between two whole lines stay in one row; a pile after them may join them
  await edit(page);
  await add(page, 'Fate', 'dice', 5);
  await add(page, 'Last', 'pile');
  await done(page);
  await expect.poll(() => below(page, 'Spread', 'Fate')).toBe(true);
  await expect.poll(() => beside(page, 'Fate', 'Last')).toBe(true);
  await ctx.close();
});
