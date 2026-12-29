import { test, expect } from '@playwright/test';
import sharp from 'sharp';
import { PHONE, createTable, joinTable, newPlayer } from './helpers';

test('dice-images: an uploaded picture, cropped, is on a side; the other player sees it when it is rolled', async ({
  browser,
}) => {
  const { ctx: c1, page: dave } = await newPlayer(browser, 'Dave', PHONE);
  const { ctx: c2, page: sam } = await newPlayer(browser, 'Sam', PHONE);
  const buffer = await sharp({ create: { width: 800, height: 400, channels: 3, background: '#208040' } })
    .png()
    .toBuffer();
  await dave.goto('/dice');
  await dave.getByRole('button', { name: '+ New die' }).click();
  await dave.getByLabel('Name', { exact: true }).fill('Marked');
  await dave.getByLabel('Number of sides').fill('2');
  await dave.getByLabel('Number of sides').blur();
  for (const n of [1, 2]) {
    await dave.getByRole('button', { name: `Side ${n}: ${n}` }).click();
    await dave.getByRole('radio', { name: 'Image' }).check();
    await expect(dave.getByRole('button', { name: 'Done' })).toBeDisabled();
    await dave.getByRole('button', { name: 'Choose image…' }).click();
    if (n === 1)
      await dave
        .getByLabel('Import images')
        .setInputFiles({ name: 'dark-mark.png', mimeType: 'image/png', buffer });
    await dave.getByRole('button', { name: 'Use dark-mark' }).click();
    const crop = dave.getByTestId('square-crop');
    await expect(crop).toHaveAttribute('data-crop', '200,0,400');
    // dragging the picture right shows more of its left; zooming keeps the middle
    const b = (await crop.boundingBox())!;
    await dave.mouse.move(b.x + 40, b.y + 60);
    await dave.mouse.down();
    await dave.mouse.move(b.x + 40 + b.width / 4, b.y + 60, { steps: 4 });
    await dave.mouse.up();
    await expect(crop).toHaveAttribute('data-crop', /^(99|100|101),0,400$/);
    await dave.getByLabel('Zoom').fill('50');
    await expect(crop).toHaveAttribute('data-crop', /,141$/);
    await dave.getByRole('button', { name: 'Rotate 90°' }).click();
    await dave.getByRole('button', { name: 'Use image' }).click();
    await expect(dave.getByLabel(/^Name \(/)).toHaveValue('dark-mark');
    await expect(dave.getByTestId('die-at-table').locator('[data-image=ready]')).toBeVisible();
    // cropping again starts from the last square
    await dave.getByRole('button', { name: 'Crop again…' }).click();
    await expect(crop).toHaveAttribute('data-crop', /,141$/);
    await dave.getByRole('button', { name: 'Cancel' }).last().click();
    await dave.getByRole('button', { name: 'Done' }).click();
    await expect(dave.getByRole('button', { name: `Side ${n}: dark-mark` })).toBeVisible();
  }
  await dave.getByRole('button', { name: 'Save' }).click();
  await expect(dave.getByRole('button', { name: 'Edit Marked' })).toBeVisible();

  await dave.getByRole('link').first().click();
  await createTable(dave, 'Marked table', { deck: 'builtin-standard-52' });
  await joinTable(sam, 'Marked table');
  await dave.getByRole('button', { name: 'Edit', exact: true }).click();
  await dave.getByRole('button', { name: '+ Add zone' }).click();
  await dave.locator('#dk-zn').fill('Dice');
  await dave.locator('#dk-zl').selectOption('dice');
  await dave.getByRole('button', { name: 'Add Marked' }).click();
  await dave.getByRole('button', { name: 'Remove d6' }).click();
  await dave.getByRole('button', { name: 'Add', exact: true }).click();
  await expect(dave.getByTestId('zone-added')).toContainText('Added');
  await dave.getByRole('dialog').getByRole('button', { name: 'Done', exact: true }).click();
  await dave.getByRole('button', { name: 'Done', exact: true }).first().click();
  await dave.getByTestId('dice-Dice').getByRole('button', { name: 'Roll all' }).click();
  const box = sam.getByTestId('dice-Dice');
  await expect(box.getByTestId('last-roll')).toHaveText('Dave rolled 1 Marked: dark-mark');
  await expect(box.locator('[data-image=ready]')).toBeVisible();

  // the library says what uses it
  await dave.goto('/');
  await dave.getByRole('link', { name: 'Dice' }).click();
  await dave.getByRole('button', { name: 'Edit Marked' }).click();
  await dave.getByRole('button', { name: 'Side 1: dark-mark' }).click();
  await dave.getByRole('button', { name: 'Change image…' }).click();
  await expect(dave.getByRole('button', { name: 'Use dark-mark' })).toContainText('1 die');
  await Promise.all([c1.close(), c2.close()]);
});
