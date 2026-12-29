import { test, expect, type Page } from '@playwright/test';
import { PHONE, createTable, joinTable, newPlayer } from './helpers';
import { settle, touchPath } from './table-helpers';

const center = async (page: Page, sel: ReturnType<Page['getByRole']>) => {
  await sel.scrollIntoViewIfNeeded();
  await settle(page);
  const b = (await sel.boundingBox())!;
  return { x: b.x + b.width / 2, y: b.y + b.height / 2 };
};
const box = (p: Page, name = 'Dice') => p.getByTestId(`dice-${name}`);
const die = (p: Page, id: string, name = 'Dice') => box(p, name).locator(`[data-die="${id}"]`);
const picked = (p: Page, name = 'Dice') => box(p, name).locator('[aria-pressed="true"]');
const rollBtn = (p: Page, label: string | RegExp, name = 'Dice') =>
  box(p, name).getByRole('button', { name: label });
const last = (p: Page, name = 'Dice') => box(p, name).getByTestId('last-roll');

/** Adds 3 d6 and 1 d20 with the d20 as the table default (or none). */
async function addDice(p: Page, name: string, { preset = false, perPlayer = false } = {}) {
  await p.getByRole('button', { name: 'Edit', exact: true }).click();
  await p.getByRole('button', { name: '+ Add zone' }).click();
  await p.locator('#dk-zn').fill(name);
  await p.locator('#dk-zl').selectOption('dice');
  const form = p.getByRole('dialog');
  await expect(form.getByLabel('Number of d6')).toHaveText('2');
  await form.getByRole('button', { name: 'More d6' }).click();
  await form.getByRole('button', { name: 'More d20' }).click();
  if (preset) await form.locator('[data-die="d20-1"]').click();
  if (perPlayer) await p.getByLabel(/One\s+per player/).check();
  await p.getByRole('button', { name: 'Add', exact: true }).click();
  await expect(p.getByTestId('zone-added')).toContainText('Added');
  await form.getByRole('button', { name: 'Done', exact: true }).click();
  await p.getByRole('button', { name: 'Done', exact: true }).first().click();
}

const table = async (browser: Parameters<typeof newPlayer>[0], name: string) => {
  const { ctx: c1, page: dave } = await newPlayer(browser, 'Dave', PHONE);
  const { ctx: c2, page: sam } = await newPlayer(browser, 'Sam', PHONE);
  await createTable(dave, name, { deck: 'builtin-standard-52' });
  await joinTable(sam, name);
  return { dave, sam, close: () => Promise.all([c1.close(), c2.close()]) };
};

test('dice-zones: the table default, sticky picks per player, rolling picked or all; everyone sees the same roll', async ({
  browser,
}) => {
  const { dave, sam, close } = await table(browser, 'Dice table');
  await addDice(dave, 'Dice', { preset: true });
  await expect(box(sam).locator('[data-die]')).toHaveCount(4);
  await expect(last(sam)).toHaveText('Not rolled yet');

  // nobody has picked: the table default (the d20) is marked for both
  await expect(die(dave, 'd20-1')).toHaveAttribute('aria-pressed', 'true');
  await expect(rollBtn(sam, 'Roll 1')).toBeVisible();
  const b = (await die(dave, 'd6-1').boundingBox())!;
  expect(Math.min(b.width, b.height)).toBeGreaterThanOrEqual(40);

  // Dave picks two d6 instead, quickly; Sam still has the default
  await die(dave, 'd20-1').click();
  await die(dave, 'd6-1').click();
  await die(dave, 'd6-2').click();
  await expect(picked(dave)).toHaveCount(2);
  await rollBtn(dave, 'Roll 2').click();
  await expect(last(dave)).toHaveText(/^Dave rolled 2d6: \d \+ \d = \d+$/);
  await expect(last(sam)).toHaveText((await last(dave).textContent())!);
  await expect(die(sam, 'd6-3')).toHaveAttribute('aria-label', 'd6 number 3, not rolled');
  await expect(die(sam, 'd6-1')).toHaveAttribute('aria-label', /, \d$/);
  await expect(picked(sam)).toHaveCount(1);

  // the picks outlive the roll and a reload
  await dave.reload();
  await expect(rollBtn(dave, 'Roll 2')).toBeVisible();
  await expect(die(dave, 'd6-1')).toHaveAttribute('aria-pressed', 'true');

  // clearing them all is a choice too: roll everything; then back to the default
  await die(dave, 'd6-1').click();
  await die(dave, 'd6-2').click();
  await rollBtn(dave, 'Roll all').click();
  await expect(last(sam)).toHaveText(/^Dave rolled 3d6 \+ 1d20: /);
  await rollBtn(dave, 'Use table default').click();
  await expect(die(dave, 'd20-1')).toHaveAttribute('aria-pressed', 'true');
  await expect(rollBtn(dave, 'Use table default')).toHaveCount(0);

  // the roll is in the log
  await sam.getByRole('button', { name: 'Log', exact: true }).click();
  await expect(sam.getByRole('region', { name: 'log panel' }).getByText(/Dave rolled 2d6: /)).toBeVisible();
  await close();
});

test('dice-zones: roll for another player by holding Roll and from their menu; Strict goes by whose roll it is', async ({
  browser,
}) => {
  const { dave, sam, close } = await table(browser, 'Roll for table');
  await addDice(dave, 'Dice');
  await die(sam, 'd6-1').click();
  await die(sam, 'd6-2').click();
  await expect(rollBtn(sam, 'Roll 2')).toBeVisible();

  // holding Roll opens the player list and rolls nothing itself; Sam's picks are marked
  const at = await center(dave, rollBtn(dave, 'Roll all'));
  await touchPath(dave, [at], { holdMs: 750 });
  await dave.getByRole('dialog', { name: 'Roll for…' }).getByRole('button', { name: 'Sam' }).click();
  const sheet = dave.getByRole('dialog', { name: 'Roll for Sam' });
  await expect(sheet.locator('[aria-pressed="true"]')).toHaveCount(2);
  await expect(last(dave)).toHaveText('Not rolled yet');
  await sheet.getByRole('button', { name: 'Roll 2' }).click();
  await expect(last(sam)).toHaveText(/^Dave rolled for Sam: 2d6: \d \+ \d = \d+$/);

  // from Sam's chip, with other dice just this once
  await touchPath(dave, [await center(dave, dave.getByTestId('seat-Sam'))], { holdMs: 750 });
  await dave.getByRole('button', { name: 'Roll dice for Sam' }).click();
  await sheet.locator('[data-die="d6-1"]').click();
  await sheet.locator('[data-die="d6-2"]').click();
  await sheet.locator('[data-die="d20-1"]').click();
  await sheet.getByRole('button', { name: 'Roll 1' }).click();
  await expect(last(sam)).toHaveText(/^Dave rolled for Sam: 1d20: \d+$/);
  await expect(rollBtn(sam, 'Roll 2')).toBeVisible();

  // Strict, Dave's turn: Sam can't roll for themselves, but can roll for Dave
  await dave.getByRole('button', { name: 'Table settings' }).click();
  await dave.locator('#sturnr').selectOption('strict');
  await dave.getByRole('dialog').getByRole('button', { name: 'Close', exact: true }).click();
  await dave.getByTestId('mode-chip').click();
  await dave.getByRole('button', { name: 'Switch' }).click();
  await expect(dave.getByTestId('turn-bar')).toHaveText(/your turn/);
  await rollBtn(sam, 'Roll 2').click();
  await expect(sam.getByText("It's Dave's turn").first()).toBeVisible();
  await expect(last(sam)).toHaveText(/^Dave rolled for Sam: 1d20/);
  await rollBtn(sam, 'Roll for another player').click();
  await sam.getByRole('dialog').getByRole('button', { name: 'Dave' }).click();
  await sam.getByRole('dialog').getByRole('button', { name: 'Roll all' }).click();
  await expect(last(dave)).toHaveText(/^Sam rolled for Dave: 3d6 \+ 1d20: /);
  await close();
});

test('dice-zones: one per player: rolling for Sam changes only their copy and tells me the result', async ({
  browser,
}) => {
  const { dave, sam, close } = await table(browser, 'Own dice table');
  await addDice(dave, 'Mine', { perPlayer: true });
  await expect(box(sam, 'Mine')).toBeVisible();
  await rollBtn(dave, 'Roll for another player', 'Mine').click();
  await dave.getByRole('dialog').getByRole('button', { name: 'Sam' }).click();
  await dave.getByRole('dialog').getByRole('button', { name: 'Roll all' }).click();
  await expect(last(sam, 'Mine')).toHaveText(/^Dave rolled for Sam: /);
  await expect(last(dave, 'Mine')).toHaveText('Not rolled yet');
  await expect(dave.getByText(/^Dave rolled for Sam: 3d6 \+ 1d20: /).first()).toBeVisible();

  // on Sam's side, Roll asks first
  await dave.getByTestId('seat-Sam').click();
  const before = (await last(dave, 'Mine').textContent())!;
  expect(before).toMatch(/^Dave rolled for Sam/);
  await rollBtn(dave, 'Roll for Sam…', 'Mine').click();
  await expect(dave.getByRole('dialog', { name: 'Roll for Sam' })).toBeVisible();
  await expect(last(sam, 'Mine')).toHaveText(before);
  await close();
});
