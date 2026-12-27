import { test, expect } from '@playwright/test';
import sharp from 'sharp';
import { newPlayer, PHONE } from './helpers';

/** A phone photo of a card: a dark card on a grey cloth, off-centre. */
async function photo() {
  const card = await sharp({ create: { width: 300, height: 420, channels: 3, background: '#14202a' } })
    .png()
    .toBuffer();
  return sharp({ create: { width: 700, height: 900, channels: 3, background: '#b4b4b4' } })
    .composite([{ input: card, left: 250, top: 300 }])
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

  // the editor: Auto-crop fits the frame to the card, Save makes a new image used for the card
  await page.getByRole('button', { name: 'Edit image…' }).first().click();
  const ed = page.getByRole('dialog', { name: 'Edit image' });
  await expect(ed.getByLabel('Zoom')).toBeEnabled();
  const zoom0 = Number(await ed.getByLabel('Zoom').inputValue());
  await ed.getByRole('button', { name: 'Auto-crop' }).click();
  await expect.poll(async () => Number(await ed.getByLabel('Zoom').inputValue())).toBeGreaterThan(zoom0);
  await ed.getByRole('button', { name: 'Save' }).click();
  await expect(ed).toHaveCount(0);
  await expect.poll(() => front.getAttribute('src')).not.toBe(before);
  await page.getByRole('button', { name: 'Done' }).click();
  await expect(page.getByTestId('card-row')).toHaveCount(1);

  // re-edit: the editor opens on the original, framed as left
  await page.getByTestId('card-row').locator('button.grow').click();
  await page.getByRole('button', { name: 'Edit image…' }).first().click();
  await expect(ed.getByLabel('Zoom')).toBeEnabled();
  await expect.poll(async () => Number(await ed.getByLabel('Zoom').inputValue())).toBeGreaterThan(zoom0);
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
