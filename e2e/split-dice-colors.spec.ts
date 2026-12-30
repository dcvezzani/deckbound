import { test, expect, type Page } from '@playwright/test';
import { PHONE, createTable, joinTable, newPlayer } from './helpers';

const zone = (p: Page) => p.getByTestId('dice-Dice');
const dice = (p: Page) => zone(p).locator('[data-die]');
const says = (p: Page) =>
  dice(p).evaluateAll((els) => els.map((e) => e.getAttribute('aria-label')!.split(', ')[1]));

test('split-dice-colors: one of two rolled d6 gets its own color; values and picks stay; they still roll as 2d6', async ({
  browser,
}) => {
  const { ctx: c1, page: dave } = await newPlayer(browser, 'Dave', PHONE);
  const { ctx: c2, page: sam } = await newPlayer(browser, 'Sam', PHONE);
  await createTable(dave, 'Split table', { deck: 'builtin-standard-52' });
  await joinTable(sam, 'Split table');
  await dave.getByRole('button', { name: 'Edit', exact: true }).click();
  await dave.getByRole('button', { name: '+ Add zone' }).click();
  await dave.locator('#dk-zn').fill('Dice');
  await dave.locator('#dk-zl').selectOption('dice');
  await dave.getByRole('button', { name: 'Add', exact: true }).click();
  await expect(dave.getByTestId('zone-added')).toContainText('Added');
  await dave.getByRole('dialog').getByRole('button', { name: 'Done', exact: true }).click();
  await zone(dave).getByRole('button', { name: 'Roll all' }).click();
  await expect(zone(sam).getByTestId('last-roll')).toHaveText(/^Dave rolled 2d6/);
  const rolled = await says(sam);
  await dice(sam).nth(1).click();
  await expect(zone(sam).getByRole('button', { name: 'Roll 1' })).toBeVisible();

  await dave.getByRole('button', { name: 'Edit Dice' }).click();
  const form = dave.getByRole('dialog');
  await form.getByRole('button', { name: 'Different color for one d6' }).click();
  await expect(form.getByRole('button', { name: /^Different color/ })).toHaveCount(0);
  await expect(form.getByLabel('Number of d6', { exact: true })).toHaveText('1');
  await expect(form.getByLabel('d6 (2) die color')).toBeFocused();
  await form.getByLabel('d6 (2) die color').fill('#2040c0');
  await form.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(form).toHaveCount(0);

  await expect(dice(sam).nth(1).locator('polygon')).toHaveAttribute('fill', '#2040c0');
  await expect(dice(sam).nth(0).locator('polygon')).not.toHaveAttribute('fill', '#2040c0');
  await expect(dice(sam)).toHaveCount(2);
  expect(await says(sam)).toEqual(rolled);
  await expect(dice(sam).nth(1)).toHaveAttribute('aria-pressed', 'true');
  await dave.getByRole('button', { name: 'Done', exact: true }).first().click();
  await zone(dave).getByRole('button', { name: 'Roll all' }).click();
  await expect(zone(sam).getByTestId('last-roll')).toHaveText(/^Dave rolled 2d6: \d \+ \d = /);
  await Promise.all([c1.close(), c2.close()]);
});
