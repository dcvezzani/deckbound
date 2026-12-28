import { test, expect } from '@playwright/test';
import { createTable, newPlayer } from './helpers';

test('deal-pins: pinned Cards each and Face open at the last deal from the pile; unpinned fields reset', async ({
  browser,
}) => {
  const { ctx, page } = await newPlayer(browser, 'Dave');
  await createTable(page, 'Pins table', { deck: 'builtin-standard-52' });
  const pile = page.getByTestId('pile-Standard 52');
  const open = async () => {
    await pile.click();
    await page.getByRole('button', { name: 'Deal…' }).click();
    await expect(page.getByRole('heading', { name: /Deal from/ })).toBeVisible();
  };
  const dealNow = async () => {
    await page.getByRole('button', { name: 'Deal', exact: true }).click();
    await expect(page.getByRole('heading', { name: /Deal from/ })).toHaveCount(0);
  };
  const faceUp = page.getByRole('radio', { name: 'Face up' });

  // unpinned: 3 face up, then the next Deal opens at 1, face down
  await open();
  await page.locator('#dk-deal').fill('3');
  await page.locator('label.dk-toggle', { hasText: 'Face up' }).click();
  await dealNow();
  await open();
  await expect(page.locator('#dk-deal')).toHaveValue('1');
  await expect(page.getByRole('radio', { name: 'Face down' })).toBeChecked();

  // pin Cards each at 2 and Face up; deal; they come back, also after a reload
  await page.locator('#dk-deal').fill('2');
  await page.getByRole('button', { name: 'Pin Cards each' }).click();
  await page.locator('label.dk-toggle', { hasText: 'Face up' }).click();
  await page.getByRole('button', { name: 'Pin Face' }).click();
  await expect(page.getByRole('button', { name: 'Pin Cards each' })).toHaveAttribute('aria-pressed', 'true');
  await dealNow();
  await page.reload();
  await open();
  await expect(page.locator('#dk-deal')).toHaveValue('2');
  await expect(faceUp).toBeChecked();
  await expect(page.getByRole('button', { name: 'Pin Face' })).toHaveAttribute('aria-pressed', 'true');

  // a pinned count follows the last deal; unpinning Face sends it back to face down next time
  await page.locator('#dk-deal').fill('4');
  await page.getByRole('button', { name: 'Pin Face' }).click();
  await dealNow();
  await open();
  await expect(page.locator('#dk-deal')).toHaveValue('4');
  await expect(page.getByRole('radio', { name: 'Face down' })).toBeChecked();

  // pins are per pile: another pile's key is untouched
  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('deckbound.dealPins') ?? '{}'));
  expect(Object.keys(stored)).toHaveLength(1);
  expect(Object.values(stored)[0]).toEqual({ count: 4 });
  await ctx.close();
});
