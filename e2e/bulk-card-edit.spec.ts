import { test, expect, type Page } from '@playwright/test';
import sharp from 'sharp';
import { newPlayer, PHONE } from './helpers';

/** A photo of a card: a `color` card on a grey cloth. */
async function photo(color: string) {
  const card = await sharp({ create: { width: 300, height: 420, channels: 3, background: color } })
    .png()
    .toBuffer();
  return sharp({ create: { width: 700, height: 900, channels: 3, background: '#b4b4b4' } })
    .composite([{ input: card, left: 250, top: 300 }])
    .png()
    .toBuffer();
}

async function addPhotoCard(page: Page, name: string, file: string, color: string) {
  await page.getByRole('button', { name: '+ Add card' }).click();
  await page.locator('#cname').fill(name);
  await page
    .getByLabel('Upload front')
    .setInputFiles({ name: file, mimeType: 'image/png', buffer: await photo(color) });
  await page.getByRole('button', { name: 'Use this front' }).click();
  await expect(page.getByAltText('front', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Done' }).click();
}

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

test('bulk-card-edit: Auto-crop fronts crops each front, asks about fronts edited by hand, leaves fronts without originals; Discard restores', async ({
  browser,
}) => {
  test.setTimeout(120_000);
  const { ctx, page } = await newPlayer(browser, 'Dave');
  page.on('dialog', (d) => d.accept());
  await page.getByRole('button', { name: 'Decks' }).click();
  await page.getByLabel('New deck name').fill('Loot');
  await page.getByRole('button', { name: 'Create' }).click();
  await addPhotoCard(page, 'Ship A', 'a.png', '#14202a');
  await addPhotoCard(page, 'Ship B', 'b.png', '#3a1a10');
  await addPhotoCard(page, 'Ship C', 'c.png', '#102a14');
  const rows = page.getByTestId('card-row');
  const fronts = () => rows.locator('img').evaluateAll((els) => els.map((e) => (e as HTMLImageElement).src));

  // Ship B: edited by hand
  await rows.nth(1).locator('button.grow').click();
  await page.getByRole('button', { name: 'Edit image…' }).first().click();
  const ed = page.getByRole('dialog', { name: 'Edit image' });
  await ed.getByRole('button', { name: 'Rotate 90°' }).click();
  await ed.getByRole('button', { name: 'Save' }).click();
  await expect(ed).toHaveCount(0);
  await page.getByRole('button', { name: 'Done' }).click();
  // Ship C: its original deleted
  await page.getByRole('button', { name: 'Images', exact: true }).click();
  await page.getByRole('list', { name: 'Images' }).getByRole('button', { name: 'c', exact: true }).click();
  await page.getByRole('button', { name: 'Delete original', exact: true }).click();
  await page.getByRole('button', { name: 'Images', exact: true }).click();
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(page.getByTestId('unsaved')).toHaveCount(0);
  const saved = await fronts();

  await page.getByLabel('Select Ship A').check();
  await page.getByRole('button', { name: 'Select all' }).click();
  await page.getByRole('button', { name: 'Edit…' }).click();
  const sheet = page.getByRole('dialog', { name: 'Edit cards' });
  await expect(sheet.getByTestId('front-counts')).toHaveText(
    '1 can be cropped, 1 edited by hand, 1 has no original',
  );
  await sheet.getByLabel('Auto-crop fronts').check();
  const ask = sheet.getByRole('radiogroup', { name: 'Fronts edited by hand' });
  await expect(ask).toContainText('1 of these fronts was already edited by hand.');
  await sheet.getByRole('button', { name: 'Apply to 3 cards' }).click();
  await expect(sheet.getByRole('alert')).toHaveText(
    'Choose whether to skip or re-crop the fronts edited by hand',
  );

  // Skip: A is cropped, B keeps the hand crop, C stays
  await ask.getByLabel('Skip them: keep my crops').check();
  await sheet.getByRole('button', { name: 'Apply to 3 cards' }).click();
  await expect(sheet).toHaveCount(0);
  await expect(page.getByText('Auto-cropped 1 front; 1 kept your crop; 1 has no original')).toBeVisible();
  let now = await fronts();
  expect(now[0]).not.toBe(saved[0]);
  expect(now.slice(1)).toEqual(saved.slice(1));
  await expect(page.getByTestId('unsaved')).toBeVisible();

  // Re-crop: B is replaced too
  await page.getByRole('button', { name: 'Edit…' }).click();
  await sheet.getByLabel('Auto-crop fronts').check();
  await ask.getByLabel('Re-crop them with Auto-crop').check();
  await sheet.getByRole('button', { name: 'Apply to 3 cards' }).click();
  await expect(sheet).toHaveCount(0);
  await expect.poll(async () => (await fronts())[1]).not.toBe(saved[1]);
  now = await fronts();
  expect(now[2]).toBe(saved[2]);

  // Discard: the saved fronts come back
  await page.getByRole('button', { name: 'Discard', exact: true }).click();
  await expect.poll(fronts).toEqual(saved);
  await ctx.close();
});

test('reset-card-fronts: Reset fronts brings back the uploaded photos, skips fronts not cropped; crop again after', async ({
  browser,
}) => {
  test.setTimeout(120_000);
  const { ctx, page } = await newPlayer(browser, 'Dave');
  await page.getByRole('button', { name: 'Decks' }).click();
  await page.getByLabel('New deck name').fill('Loot');
  await page.getByRole('button', { name: 'Create' }).click();
  await addPhotoCard(page, 'Merchant A', 'm1.png', '#203a5a');
  await addPhotoCard(page, 'Merchant B', 'm2.png', '#5a3a20');
  await addPhotoCard(page, 'Merchant C', 'm3.png', '#205a3a');
  const rows = page.getByTestId('card-row');
  const fronts = () => rows.locator('img').evaluateAll((els) => els.map((e) => (e as HTMLImageElement).src));
  const uploaded = await fronts();
  const sheet = page.getByRole('dialog', { name: 'Edit cards' });
  const choose = (label: string) =>
    sheet.getByRole('radiogroup', { name: 'Front artwork' }).getByLabel(label).check();

  // crop A and B
  await page.getByLabel('Select Merchant A').check();
  await page.getByLabel('Select Merchant B').check();
  await page.getByRole('button', { name: 'Edit…' }).click();
  await expect(sheet.getByLabel('Reset fronts to the uncropped photo')).toBeDisabled();
  await choose('Auto-crop fronts');
  await sheet.getByRole('button', { name: 'Apply to 2 cards' }).click();
  await expect(sheet).toHaveCount(0);
  await expect.poll(async () => (await fronts())[1]).not.toBe(uploaded[1]);

  // reset all three: A and B go back to the uploaded photos, C was never cropped
  await page.getByLabel('Select Merchant C').check();
  await page.getByRole('button', { name: 'Edit…' }).click();
  await choose('Reset fronts to the uncropped photo');
  await expect(sheet.getByTestId('front-counts')).toHaveText("2 can be reset, 1 isn't cropped");
  await sheet.getByRole('button', { name: 'Apply to 3 cards' }).click();
  await expect(sheet).toHaveCount(0);
  await expect(page.getByText("Reset 2 fronts; 1 isn't cropped")).toBeVisible();
  await expect.poll(fronts).toEqual(uploaded);

  // and crop again
  await page.getByRole('button', { name: 'Edit…' }).click();
  await choose('Auto-crop fronts');
  await sheet.getByRole('button', { name: 'Apply to 3 cards' }).click();
  await expect(sheet).toHaveCount(0);
  await expect(page.getByText('Auto-cropped 3 fronts')).toBeVisible();
  const again = await fronts();
  expect(again.every((src, i) => src !== uploaded[i])).toBe(true);
  await ctx.close();
});
