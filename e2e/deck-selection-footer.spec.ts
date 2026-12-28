import { test, expect, type Page } from '@playwright/test';
import { newPlayer, PHONE } from './helpers';

async function newDeck(page: Page, names: string[]) {
  await page.getByRole('button', { name: 'Decks' }).click();
  await page.getByLabel('New deck name').fill('Loot');
  await page.getByRole('button', { name: 'Create' }).click();
  for (const n of names) {
    await page.getByRole('button', { name: '+ Add card' }).click();
    await page.locator('#cname').fill(n);
    await page.getByRole('button', { name: 'Done' }).click();
  }
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(page.getByTestId('unsaved')).toHaveCount(0);
}

const order = (page: Page) => page.getByTestId('card-row').locator('button.grow strong').allInnerTexts();

test('deck-selection-footer: move a run, gather, Move to… Before, Duplicate; Discard undoes', async ({
  browser,
}) => {
  test.setTimeout(90_000);
  const { ctx, page } = await newPlayer(browser, 'Dave');
  await newDeck(page, ['A', 'B', 'C', 'D', 'E', 'F']);
  const bar = page.getByRole('toolbar', { name: 'Selection actions' });
  await expect(bar).toHaveCount(0);

  // a run C, D moves up together and stays selected
  await page.getByLabel('Select C').check();
  await page.getByLabel('Select D').check();
  await expect(bar).toBeVisible();
  await expect(bar.getByTestId('deck-selection-count')).toHaveText('2 selected');
  await bar.getByRole('button', { name: 'Move selected cards up' }).click();
  expect(await order(page)).toEqual(['A', 'C', 'D', 'B', 'E', 'F']);
  await expect(page.getByLabel('Select C')).toBeChecked();
  await bar.getByRole('button', { name: 'Move selected cards up' }).click();
  expect(await order(page)).toEqual(['C', 'D', 'A', 'B', 'E', 'F']);
  await expect(bar.getByRole('button', { name: 'Move selected cards up' })).toBeDisabled();
  await bar.getByRole('button', { name: 'Clear' }).click();
  await expect(bar).toHaveCount(0);

  // a scattered selection is gathered first: A joins F
  await page.getByLabel('Select A').check();
  await page.getByLabel('Select F').check();
  await bar.getByRole('button', { name: 'Move selected cards down' }).click();
  expect(await order(page)).toEqual(['C', 'D', 'B', 'E', 'A', 'F']);
  await expect(bar.getByRole('button', { name: 'Move selected cards down' })).toBeDisabled();

  // Move to… Before C
  await bar.getByRole('button', { name: 'Move to…' }).click();
  const sheet = page.getByRole('dialog', { name: 'Move 2 cards' });
  await sheet.getByRole('button', { name: 'Before C' }).click();
  await expect(sheet).toHaveCount(0);
  expect(await order(page)).toEqual(['A', 'F', 'C', 'D', 'B', 'E']);

  // Duplicate: copies after their originals, and the copies are selected
  await bar.getByRole('button', { name: 'Duplicate' }).click();
  expect(await order(page)).toEqual(['A', 'A (copy)', 'F', 'F (copy)', 'C', 'D', 'B', 'E']);
  await expect(page.getByLabel('Select A (copy)')).toBeChecked();
  await expect(page.getByLabel('Select A', { exact: true })).not.toBeChecked();
  await expect(page.getByTestId('unsaved')).toBeVisible();

  // the top bar is gone; Discard undoes it all
  await page.getByRole('button', { name: 'Discard' }).click();
  await expect(page.getByTestId('unsaved')).toHaveCount(0);
  expect(await order(page)).toEqual(['A', 'B', 'C', 'D', 'E', 'F']);
  await ctx.close();
});

test('deck-selection-footer: on a phone the footer stays in view and goes compact with More…', async ({
  browser,
}) => {
  test.setTimeout(90_000);
  const { ctx, page } = await newPlayer(browser, 'Dave', PHONE);
  await newDeck(page, ['A', 'B', 'C']);
  // grow the list past the screen with Select all → Duplicate
  await page.getByLabel('Select A').check();
  const bar = page.getByRole('toolbar', { name: 'Selection actions' });
  const more = async (name: string) => {
    await bar.getByRole('button', { name: 'More…' }).click();
    await page.getByRole('dialog', { name: 'More selection actions' }).getByRole('button', { name }).click();
  };
  for (let i = 0; i < 3; i++) {
    await more('Select all');
    await more('Duplicate');
  }
  await expect(page.getByTestId('card-row')).toHaveCount(24);
  // compact: ↑ ↓, Edit…, More…, Clear; it fits
  for (const n of ['Move selected cards up', 'Move selected cards down', 'Edit…', 'More…', 'Clear'])
    await expect(bar.getByRole('button', { name: n })).toBeVisible();
  await expect(bar.getByRole('button', { name: 'Duplicate' })).toHaveCount(0);
  expect(await bar.evaluate((el) => el.scrollWidth <= el.clientWidth + 1)).toBe(true);

  // scrolled to the bottom: the footer is still at the bottom of the screen, and the last row is not under it
  await page.getByTestId('card-row').last().scrollIntoViewIfNeeded();
  await page.mouse.wheel(0, 5000);
  const vh = page.viewportSize()!.height;
  const b = (await bar.boundingBox())!;
  expect(Math.abs(b.y + b.height - vh)).toBeLessThanOrEqual(2);
  const last = (await page.getByTestId('card-row').last().boundingBox())!;
  expect(last.y + last.height).toBeLessThanOrEqual(b.y + 1);

  // More… → Remove clears the selection and the footer
  await more('Remove');
  await expect(bar).toHaveCount(0);
  await expect(page.getByTestId('card-row')).toHaveCount(12);
  await ctx.close();
});
