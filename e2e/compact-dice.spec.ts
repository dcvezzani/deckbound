import { test, expect, type Locator, type Page } from '@playwright/test';
import { PHONE, createTable, joinTable, newPlayer } from './helpers';

const zone = (p: Page) => p.getByRole('region', { name: 'Skull', exact: true });
const roll = (p: Page) => zone(p).locator('.dk-zh').getByRole('button', { name: /^Roll/ });
const last = (p: Page) => zone(p).getByTestId('last-roll');
const fill = (l: Locator) => l.locator('polygon, circle').first().getAttribute('fill');
const glyph = (l: Locator) => l.locator('path, text').getAttribute('fill');

async function hold(p: Page, at: Locator) {
  await at.scrollIntoViewIfNeeded();
  const b = (await at.boundingBox())!;
  await p.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
  await p.mouse.down();
  await p.waitForTimeout(650);
  await p.mouse.up();
}

test('compact-dice and die-side-colors: a die with colored sides in a compact zone; every action from the header', async ({
  browser,
}) => {
  const { ctx: c1, page: dave } = await newPlayer(browser, 'Dave', PHONE);
  const { ctx: c2, page: sam } = await newPlayer(browser, 'Sam', PHONE);
  await dave.goto('/');
  await dave.getByRole('link', { name: 'Dice' }).click();
  await dave.getByRole('button', { name: '+ New die' }).click();
  await dave.getByLabel('Name', { exact: true }).fill('Omen');
  const side = (n: number) => dave.getByRole('button', { name: new RegExp(`^Side ${n}: `) });
  const done = () => dave.getByRole('button', { name: 'Done' }).click();

  // a red skull and a gold plain 2, the rest follow the die
  await side(1).click();
  await dave.getByRole('radio', { name: 'Icon' }).check();
  await dave.getByRole('button', { name: 'Skull', exact: true }).click();
  const colors = dave.getByRole('group', { name: 'Colors of this side' });
  await expect(colors.getByText('Same as die')).toHaveCount(2);
  await dave.getByLabel('Side glyph color').fill('#e03020');
  await expect(colors.getByText('Same as die')).toHaveCount(1);
  await dave.getByLabel('Side die color').fill('#e04020');
  await expect(dave.getByTestId('side-contrast')).toBeVisible();
  await dave.getByRole('button', { name: 'Reset side die color' }).click();
  await expect(dave.getByTestId('side-contrast')).toHaveCount(0);
  await done();
  await side(2).click();
  await dave.getByLabel('Side die color').fill('#ffd700');
  await done();
  await expect(side(2)).toHaveAccessibleName('Side 2: 2');
  await expect(side(2)).toHaveClass(/changed/);
  expect([await glyph(side(1)), await fill(side(2))]).toEqual(['#e03020', '#ffd700']);

  // the die's own colors: side 1 follows with its die color only; a clash names the side
  await dave.getByLabel('Glyph color', { exact: true }).fill('#102040');
  expect([await glyph(side(1)), await glyph(side(3))]).toEqual(['#e03020', '#102040']);
  await dave.getByLabel('Die color', { exact: true }).fill('#d03020');
  await expect(dave.getByTestId('sides-contrast')).toContainText('side 1.');
  await dave.getByLabel('Die color', { exact: true }).fill('#ffffff');
  await expect(dave.getByTestId('sides-contrast')).toHaveCount(0);
  expect(await fill(side(1))).toBe('#ffffff');
  // a side with only a color is asked about when it would go
  await side(6).click();
  await dave.getByLabel('Side die color').fill('#ffd700');
  await done();
  dave.once('dialog', (d) => {
    expect(d.message()).toContain('the colors of side 6');
    void d.accept();
  });
  await dave.getByLabel('Number of sides').fill('2');
  await dave.getByLabel('Number of sides').blur();
  await expect(side(3)).toHaveCount(0);
  await dave.getByRole('button', { name: 'Save' }).click();
  await expect(dave.getByRole('button', { name: 'Edit Omen' })).toBeVisible();
  await dave.getByRole('button', { name: 'Back to lobby' }).click();

  // a compact zone with 2 d6 and the Omen
  await createTable(dave, 'Compact table', { deck: 'builtin-standard-52' });
  await joinTable(sam, 'Compact table');
  await dave.getByRole('button', { name: 'Edit', exact: true }).click();
  await dave.getByRole('button', { name: '+ Add zone' }).click();
  const form = dave.getByRole('dialog');
  await dave.locator('#dk-zn').fill('Skull');
  await dave.locator('#dk-zl').selectOption('dice');
  await form.getByRole('button', { name: 'Add Omen' }).click();
  await form.getByLabel('Compact').check();
  await dave.getByRole('button', { name: 'Add', exact: true }).click();
  await expect(dave.getByTestId('zone-added')).toContainText('Added');
  await form.getByRole('button', { name: 'Done', exact: true }).click();
  await expect(roll(dave)).toHaveCount(0); // the editing buttons are there instead
  await dave.getByRole('button', { name: 'Done', exact: true }).first().click();

  // only small dice, side by side, with Roll on the header line
  const dice = zone(sam).locator('[data-die]');
  await expect(dice).toHaveCount(3);
  const boxes = await dice.evaluateAll((els) => els.map((e) => e.getBoundingClientRect().toJSON()));
  expect(new Set(boxes.map((b) => Math.round(b.top))).size).toBe(1);
  for (const b of boxes) expect(Math.round(b.width)).toBe(40);
  await expect(dice.locator('small').first()).toBeHidden();
  await expect(zone(sam).locator('.dk-dice-actions')).toHaveCount(0);
  await expect(roll(sam)).toHaveText('Roll all');
  expect((await zone(sam).boundingBox())!.height).toBeLessThan(110);

  // pick the Omen and roll it: both see the side in its own colors
  const omen = (p: Page) => zone(p).getByRole('button', { name: /^Omen number 1/ });
  expect(await fill(omen(dave))).toBe('#ffffff'); // not rolled: the die's
  await omen(dave).click();
  await expect(roll(dave)).toHaveText('Roll 1');
  await roll(dave).click();
  await expect(last(sam)).toHaveText(/^Dave rolled 1 Omen: /);
  const two = /, 2$/.test((await omen(sam).getAttribute('aria-label'))!);
  expect(two ? await fill(omen(sam)) : await glyph(omen(sam))).toBe(two ? '#ffd700' : '#e03020');

  // the header menu: names, the last roll, picking, and every action
  await zone(dave).locator('.dk-zh b').click();
  const menu = dave.getByRole('dialog', { name: 'Skull' });
  await expect(menu.getByTestId('last-roll')).toHaveText(/^Dave rolled 1 Omen/);
  await expect(menu.locator('[data-die] small').last()).toHaveText('Omen');
  await expect(menu.getByRole('button', { name: 'Roll for…' })).toBeVisible();
  await menu.locator('[data-die="d6-1"]').click();
  await expect(menu.getByRole('button', { name: 'Roll 2' })).toBeVisible();
  await expect(roll(dave)).toHaveText('Roll 2');
  await menu.getByRole('button', { name: 'Use table default' }).click();
  await expect(menu.getByRole('button', { name: 'Use table default' })).toHaveCount(0);
  await menu.getByRole('button', { name: 'Roll all' }).click();
  await expect(menu).toHaveCount(0);
  await expect(last(sam)).toHaveText(/^Dave rolled 2d6 \+ 1 Omen: /);

  // holding Roll on the header line rolls for Sam
  await hold(dave, roll(dave));
  await dave.getByRole('dialog', { name: 'Roll for…' }).getByRole('button', { name: 'Sam' }).click();
  await dave.getByRole('dialog', { name: 'Roll for Sam' }).getByRole('button', { name: 'Roll all' }).click();
  await expect(last(sam)).toHaveText(/^Dave rolled for Sam: /);

  // not compact: the actions are under the dice again, and still in the menu
  await dave.getByRole('button', { name: 'Edit', exact: true }).click();
  await dave.getByRole('button', { name: 'Edit Skull' }).click();
  await dave.getByRole('dialog').getByLabel('Compact').uncheck();
  await dave.getByRole('dialog').getByRole('button', { name: 'Save', exact: true }).click();
  await dave.getByRole('button', { name: 'Done', exact: true }).first().click();
  await expect(zone(sam).locator('.dk-dice-actions').getByRole('button', { name: 'Roll all' })).toBeVisible();
  await expect(roll(sam)).toHaveCount(0);
  await zone(sam).locator('.dk-zh b').click();
  await expect(
    sam.getByRole('dialog', { name: 'Skull' }).getByRole('button', { name: 'Roll for…' }),
  ).toBeVisible();
  await Promise.all([c1.close(), c2.close()]);
});
