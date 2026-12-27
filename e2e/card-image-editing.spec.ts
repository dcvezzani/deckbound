import { test, expect } from '@playwright/test';
import sharp from 'sharp';
import { newPlayer, PHONE } from './helpers';

/** A phone photo of a card: a dark card on a grey cloth, off-centre (`dx` moves the card sideways; `color` is the card's). */
async function photo(dx = 0, color = '#14202a') {
  const card = await sharp({ create: { width: 300, height: 420, channels: 3, background: color } })
    .png()
    .toBuffer();
  return sharp({ create: { width: 700, height: 900, channels: 3, background: '#b4b4b4' } })
    .composite([{ input: card, left: 250 + dx, top: 300 }])
    .png()
    .toBuffer();
}

test('card-image-editing: upload a photo, Auto-crop it in Edit image…, the card uses the edited image; re-edit; Delete originals… removes Edit (phone)', async ({
  browser,
}) => {
  test.setTimeout(90_000);
  const { ctx, page } = await newPlayer(browser, 'Dave', PHONE);
  await page.getByRole('button', { name: 'Decks' }).click();
  await page.getByLabel('New deck name').fill('Loot');
  await page.getByRole('button', { name: 'Create' }).click();
  await expect(page.getByRole('heading', { name: 'Loot' })).toBeVisible();
  await page.getByRole('button', { name: '+ Add card' }).click();
  await page.locator('#cname').fill('Ship');
  await page
    .getByLabel('Upload front')
    .setInputFiles({ name: 'IMG_0963.png', mimeType: 'image/png', buffer: await photo() });
  await page.getByRole('button', { name: 'Use this front' }).click();
  const front = page.getByAltText('front', { exact: true });
  await expect(front).toBeVisible();
  const before = await front.getAttribute('src');

  // the editor: the crop box starts on the whole photo; Auto-crop puts it on the card (300×420 at 250,300)
  await page.getByRole('button', { name: 'Edit image…' }).first().click();
  const ed = page.getByRole('dialog', { name: 'Edit image' });
  const box = ed.getByTestId('crop-box');
  const cropOf = async () => (await box.getAttribute('data-crop'))!.split(',').map(Number);
  await expect(box).toHaveAttribute('data-crop', '0,0,700,900');
  await ed.getByRole('button', { name: 'Auto-crop' }).click();
  await expect.poll(async () => (await cropOf())[2]).toBeLessThan(340);
  const [x, y, w, h] = await cropOf();
  expect(Math.abs(x - 250)).toBeLessThanOrEqual(10);
  expect(Math.abs(y - 300)).toBeLessThanOrEqual(10);
  expect(Math.abs(w - 300)).toBeLessThanOrEqual(20);
  expect(Math.abs(h - 420)).toBeLessThanOrEqual(20);
  // nudge the left edge inwards: only the left edge moves
  const handle = (await ed.getByLabel('Crop left edge').boundingBox())!;
  await page.mouse.move(handle.x + handle.width / 2, handle.y + handle.height / 2);
  await page.mouse.down();
  await page.mouse.move(handle.x + handle.width / 2 + 20, handle.y + handle.height / 2, { steps: 4 });
  await page.mouse.up();
  const [x2, y2, w2, h2] = await cropOf();
  expect(x2).toBeGreaterThan(x + 10);
  expect(x2 + w2).toBe(x + w);
  expect([y2, h2]).toEqual([y, h]);
  await expect(ed.getByTestId('crop-preview').locator('img')).toBeVisible();
  const saved = await box.getAttribute('data-crop');
  await ed.getByRole('button', { name: 'Save' }).click();
  await expect(ed).toHaveCount(0);
  await expect.poll(() => front.getAttribute('src')).not.toBe(before);
  await page.getByRole('button', { name: 'Done' }).click();
  await expect(page.getByTestId('card-row')).toHaveCount(1);

  // re-edit: the editor opens on the original with the crop box where it was left
  await page.getByTestId('card-row').locator('button.grow').click();
  await page.getByRole('button', { name: 'Edit image…' }).first().click();
  await expect(box).toHaveAttribute('data-crop', saved!);
  await ed.getByRole('button', { name: 'Cancel' }).click();
  await page.getByRole('button', { name: 'Done' }).click();

  // the deck's images: one original kept; delete it after confirming
  await page.getByRole('button', { name: 'Images', exact: true }).click();
  const section = page.getByRole('region', { name: 'Deck images' });
  await expect(section.getByTestId('originals-kept')).toContainText(/Originals kept: 1 \(\d+ KB\)/);
  await section.getByRole('button', { name: 'Delete originals…' }).click();
  await expect(section.getByRole('group', { name: 'Delete originals' })).toContainText(
    /Delete 1 original \(\d+ KB\)/,
  );
  await section.getByRole('button', { name: 'Delete originals', exact: true }).click();
  await expect(section.getByTestId('originals-kept')).toHaveText('Originals kept: 0');

  // no Edit image… any more, with a note
  await page.getByTestId('card-row').locator('button.grow').click();
  await expect(page.getByAltText('front', { exact: true })).toBeVisible();
  await expect(page.getByTestId('edit-note').first()).toContainText('Upload it again to edit it');
  await expect(page.getByRole('button', { name: 'Edit image…' })).toHaveCount(0);
  await ctx.close();
});

test('card-image-editing: Auto-crop on import crops each photo, is on by default and remembered when off', async ({
  browser,
}) => {
  test.setTimeout(90_000);
  const { ctx, page } = await newPlayer(browser, 'Dave');
  await page.getByRole('button', { name: 'Decks' }).click();
  await page.getByRole('button', { name: 'Images' }).click();
  const opt = page.getByLabel('Auto-crop each image');
  await expect(opt).toBeChecked();
  await page.getByLabel('Import images').setInputFiles([
    { name: 'IMG_1004.png', mimeType: 'image/png', buffer: await photo() },
    { name: 'IMG_1005.png', mimeType: 'image/png', buffer: await photo(-120, '#3a1a10') },
  ]);
  await expect(page.getByTestId('import-result')).toContainText('Imported 2 images, 2 auto-cropped.');
  const grid = page.getByRole('list', { name: 'Images' });
  // one cropped image per photo, each named after its file
  await expect(grid.getByRole('listitem')).toHaveCount(2);
  await expect(grid.getByRole('button', { name: 'IMG_1005', exact: true })).toBeVisible();
  await grid.getByRole('button', { name: 'IMG_1004', exact: true }).click();
  await page.getByRole('button', { name: 'Edit image…' }).click();
  const ed = page.getByRole('dialog', { name: 'Edit image' });
  await expect
    .poll(async () => Number((await ed.getByTestId('crop-box').getAttribute('data-crop'))!.split(',')[2]))
    .toBeLessThan(340);
  await ed.getByRole('button', { name: 'Cancel' }).click();
  await page.keyboard.press('Escape');

  // turned off: imported as is, and still off after a reload
  await opt.uncheck();
  await page
    .getByLabel('Import images')
    .setInputFiles([{ name: 'art.png', mimeType: 'image/png', buffer: await photo() }]);
  await expect(page.getByTestId('import-result')).toHaveText('Imported 1 image.');
  await page.reload();
  await page.getByRole('button', { name: 'Decks' }).click();
  await page.getByRole('button', { name: 'Images' }).click();
  await expect(page.getByLabel('Auto-crop each image')).not.toBeChecked();
  await ctx.close();
});
