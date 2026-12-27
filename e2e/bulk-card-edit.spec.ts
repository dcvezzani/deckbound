import { test, expect, type Page } from '@playwright/test';
import sharp from 'sharp';
import { newPlayer, PHONE } from './helpers';

const png = (color: string) =>
  sharp({ create: { width: 250, height: 350, channels: 3, background: color } })
    .png()
    .toBuffer();

async function addCard(page: Page, name: string, meta: [string, string][] = [], back?: Buffer) {
  await page.getByRole('button', { name: '+ Add card' }).click();
  await page.locator('#cname').fill(name);
  if (back) {
    await page
      .getByLabel('Upload back')
      .setInputFiles({ name: 'back.png', mimeType: 'image/png', buffer: back });
    await page.getByRole('button', { name: 'Use this back' }).click();
    await expect(page.getByAltText('back', { exact: true })).toBeVisible();
  }
  for (const [k, v] of meta) {
    await page.getByRole('button', { name: '+ Property' }).click();
    const row = page.getByTestId('meta-row').last();
    await row.getByLabel('Property name').fill(k);
    await row.getByLabel('Property value').fill(v);
  }
  await page.getByRole('button', { name: 'Done' }).click();
}

test('bulk-card-edit: rename and number, set and remove properties, copies, deck back; Discard undoes (phone)', async ({
  browser,
}) => {
  test.setTimeout(90_000);
  const { ctx, page } = await newPlayer(browser, 'Dave', PHONE);
  await page.getByRole('button', { name: 'Decks' }).click();
  await page.getByLabel('New deck name').fill('Loot');
  await page.getByRole('button', { name: 'Create' }).click();
  await addCard(page, 'Instructions');
  await addCard(page, 'IMG_0994', [
    ['type', 'rules'],
    ['cost', '1'],
  ]);
  await addCard(page, 'IMG_0995', [['cost', '2']]);
  await addCard(page, 'IMG_0996', [], await png('#aa3322'));
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(page.getByTestId('unsaved')).toHaveCount(0);

  for (const n of ['IMG_0994', 'IMG_0995', 'IMG_0996']) await page.getByLabel(`Select ${n}`).check();
  const bar = page.getByLabel('Selection actions');
  await expect(bar.getByRole('button', { name: 'Edit…' })).toBeVisible();
  await expect(bar.getByRole('button', { name: 'Set count' })).toHaveCount(0);
  // the bar fits a phone
  expect(await bar.evaluate((el) => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
  await bar.getByRole('button', { name: 'Edit…' }).click();

  const ed = page.getByRole('dialog', { name: 'Edit cards' });
  await expect(ed.getByRole('heading', { name: 'Edit 3 cards' })).toBeVisible();
  await expect(ed.getByLabel('Name', { exact: true })).toHaveAttribute('placeholder', 'Mixed');
  await expect(ed.getByLabel('Copies')).toHaveValue('1');
  await expect(ed.getByText('Mixed: the cards have different backs.')).toBeVisible();
  await expect(ed.getByTestId('bulk-prop').filter({ hasText: 'type' })).toContainText('1 of 3 have it');

  await ed.getByLabel('Name', { exact: true }).fill('Instructions');
  await ed.getByLabel(/Number them/).check();
  await ed.getByLabel('Value of type').fill('rules');
  await ed.getByRole('button', { name: 'Remove cost from all' }).click();
  await ed.getByRole('button', { name: '+ Add property' }).click();
  await ed.getByLabel('Property name').fill('page');
  await ed.getByLabel('Value of page').fill('yes');
  await ed.getByLabel('Copies').fill('2');
  await ed.getByRole('button', { name: 'Use deck back' }).click();
  await expect(ed.getByTestId('bulk-back-note')).toBeVisible();
  await ed.getByRole('button', { name: 'Apply to 3 cards' }).click();
  await expect(ed).toHaveCount(0);

  const rows = page.getByTestId('card-row');
  await expect(rows).toHaveText([
    /Instructions\s*×1/,
    /Instructions 1\s*×2/,
    /Instructions 2\s*×2/,
    /Instructions 3\s*×2/,
  ]);
  await expect(page.getByTestId('unsaved')).toBeVisible();

  // each card: type = rules, page = yes, no cost, the deck back
  await rows.nth(3).locator('button.grow').click();
  const props = page.getByTestId('meta-row');
  await expect(props).toHaveCount(2);
  await expect(props.nth(0).getByLabel('Property name')).toHaveValue('type');
  await expect(props.nth(0).getByLabel('Property value')).toHaveValue('rules');
  await expect(props.nth(1).getByLabel('Property name')).toHaveValue('page');
  await expect(page.getByAltText('back', { exact: true })).toHaveCount(0);
  await page.getByRole('button', { name: 'Done' }).click();

  // Discard: back to the saved deck
  await page.getByRole('button', { name: 'Discard', exact: true }).click();
  await expect(rows).toHaveText([/Instructions\s*×1/, /IMG_0994\s*×1/, /IMG_0995\s*×1/, /IMG_0996\s*×1/]);
  await ctx.close();
});

test('bulk-card-edit: untouched fields keep each card its own; a bad count is refused', async ({
  browser,
}) => {
  const { ctx, page } = await newPlayer(browser, 'Dave');
  await page.getByRole('button', { name: 'Decks' }).click();
  await page.getByLabel('New deck name').fill('Mixed');
  await page.getByRole('button', { name: 'Create' }).click();
  await addCard(page, 'Knight');
  await addCard(page, 'Bishop');
  await page.getByLabel('Select Knight').check();
  await page.getByLabel('Select Bishop').check();
  await page.getByRole('button', { name: 'Edit…' }).click();
  const ed = page.getByRole('dialog', { name: 'Edit cards' });
  await ed.getByLabel('Copies').fill('0');
  await ed.getByRole('button', { name: 'Apply to 2 cards' }).click();
  await expect(ed.getByRole('alert')).toHaveText('Copies must be a whole number from 1 to 500');
  await ed.getByLabel('Copies').fill('4');
  await ed.getByRole('button', { name: 'Apply to 2 cards' }).click();
  await expect(page.getByTestId('card-row')).toHaveText([/Knight\s*×4/, /Bishop\s*×4/]);
  await ctx.close();
});
