import { test, expect } from '@playwright/test';
import { newPlayer, createTable, draw, handCards, rowCards, PHONE } from './helpers';
import { settle } from './table-helpers';
import { table } from './free-helpers';

test('move-selection-here: every zone opens an actions sheet; Move N selected cards here moves the selection from two zones in one Undo step; not offered where the cards already are; a pile takes it on top (phone)', async ({
  browser,
}) => {
  test.setTimeout(90_000);
  const { ctx, page } = await table(browser, 'off');
  const region = (n: string) => page.getByRole('region', { name: n, exact: true });
  const sheet = page.getByRole('dialog');
  const pyramid = page.getByTestId('row-Pyramid').locator('[data-h]');
  await draw(page, 'Stock', 2);
  await expect(rowCards(page, 'Row')).toHaveCount(1);

  // a spread's sheet: zone-wide actions only, and no menu over the cards
  await region('Row').locator('.dk-zh b').click();
  await expect(sheet.getByRole('heading', { name: /Row · 1/ })).toBeVisible();
  for (const n of ['Point out', 'Select all', 'Gather all cards here', 'All face up', 'All face down'])
    await expect(sheet.getByRole('button', { name: n, exact: true })).toBeVisible();
  for (const n of ['Draw 1 (hold to change)', 'Deal…', 'Turn over', 'Top card info'])
    await expect(sheet.getByRole('button', { name: n, exact: true })).toHaveCount(0);
  await expect(page.getByRole('menu')).toHaveCount(0);
  await sheet.getByRole('button', { name: 'Close' }).click();

  // a free zone: no Shuffle
  await region('Pyramid').locator('.dk-zh b').click();
  await expect(sheet.getByRole('button', { name: 'Point out' })).toBeVisible();
  await expect(sheet.getByRole('button', { name: 'Shuffle' })).toHaveCount(0);
  await expect(sheet.getByRole('button', { name: /selected card/ })).toHaveCount(0);
  await sheet.getByRole('button', { name: 'Close' }).click();

  // select one hand card and the Row card
  const handH = await handCards(page).first().getAttribute('data-h');
  const rowH = await rowCards(page, 'Row').first().getAttribute('data-h');
  await handCards(page).first().click();
  await rowCards(page, 'Row').first().click();
  await expect(page.getByTestId('selection-count')).toHaveText('2 selected in 2 zones');

  // not offered on a zone holding every selected card... but Row holds only one of them
  await region('Row').locator('.dk-zh b').click();
  await expect(sheet.getByRole('button', { name: 'Move 2 selected cards here' })).toBeVisible();
  await sheet.getByRole('button', { name: 'Close' }).click();

  // to Pyramid: both land there, one Undo puts them back
  await region('Pyramid').locator('.dk-zh b').click();
  await sheet.getByRole('button', { name: 'Move 2 selected cards here' }).click();
  await expect(sheet).toHaveCount(0);
  await settle(page);
  await expect(pyramid).toHaveCount(2);
  await expect(rowCards(page, 'Row')).toHaveCount(0);
  await expect(handCards(page)).toHaveCount(1);
  await expect(page.getByRole('toolbar', { name: 'Selection' })).toHaveCount(0);
  await page.getByRole('button', { name: 'Undo' }).click();
  await expect(rowCards(page, 'Row')).toHaveCount(1);
  await expect(handCards(page)).toHaveCount(2);
  await expect(pyramid).toHaveCount(0);

  // only the Row card selected: Row's sheet does not offer it
  await page.locator(`[data-testid="row-Row"] [data-h="${rowH}"]`).click();
  await region('Row').locator('.dk-zh b').click();
  await expect(sheet.getByRole('button', { name: 'Point out' })).toBeVisible();
  await expect(sheet.getByRole('button', { name: /selected card/ })).toHaveCount(0);
  await sheet.getByRole('button', { name: 'Close' }).click();

  // to the Stock pile: on top
  await page.getByTestId('pile-Stock').click();
  await sheet.getByRole('button', { name: 'Move 1 selected card here' }).click();
  await settle(page);
  await expect(rowCards(page, 'Row')).toHaveCount(0);
  expect(handH).toBeTruthy();
  await ctx.close();
});

test('move-selection-here: the hint shows on the first selection and not again once closed', async ({
  browser,
}) => {
  const { ctx, page } = await newPlayer(browser, 'Dave', PHONE, { hints: true });
  await createTable(page, `Hint ${Date.now() % 100000}`, { deck: 'builtin-standard-52' });
  await draw(page, 'Standard 52', 2);
  const hint = page.getByRole('note').filter({ hasText: "Tap a zone's name to move them there" });
  await handCards(page).first().click();
  await expect(hint).toBeVisible();
  await page.getByRole('button', { name: 'Close hint' }).click();
  await expect(hint).toHaveCount(0);
  await page.getByRole('toolbar', { name: 'Selection' }).getByRole('button', { name: 'Clear' }).click();
  await handCards(page).nth(1).click();
  await expect(page.getByRole('toolbar', { name: 'Selection' })).toBeVisible();
  await expect(hint).toHaveCount(0);
  await page.reload();
  await handCards(page).first().click();
  await expect(hint).toHaveCount(0);
  await ctx.close();
});
