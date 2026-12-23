import { test, expect } from '@playwright/test';
import { settle } from './table-helpers';
import { table, layThree } from './free-helpers';

test('zone-group-edits: Duplicate makes an empty numbered copy; Edit together keeps Mixed values, applies a change and Name as; Remove empty zones keeps the deck home (phone)', async ({
  browser,
}) => {
  test.setTimeout(90_000);
  const { ctx, page } = await table(browser, 'off');
  await layThree(page);
  const region = (n: string) => page.getByRole('region', { name: n, exact: true });
  const pick = (n: string) => region(n).locator('.dk-zh b').click();
  const bar = page.getByRole('toolbar', { name: 'Zone selection' });
  await page.getByRole('button', { name: 'Edit', exact: true }).click();

  // Duplicate Pyramid: an empty copy with its kind
  await pick('Pyramid');
  await expect(page.getByTestId('zone-selection-count')).toHaveText('1 zone selected');
  await expect(bar.getByRole('button', { name: 'Edit…' })).toHaveCount(0);
  await bar.getByRole('button', { name: 'Duplicate' }).click();
  await expect(region('Pyramid 2')).toBeVisible();
  await expect(page.getByTestId('row-Pyramid 2').locator('.dk-fslot')).toHaveCount(0);
  await expect(page.getByTestId('row-Pyramid').locator('.dk-fslot')).toHaveCount(3);
  // the bar fits on one line on a phone
  const b = (await bar.boundingBox())!;
  expect(b.height).toBeLessThan(80);
  await bar.getByRole('button', { name: 'Clear' }).click();

  // Edit Row and Pyramid 2 together: Kind shows Mixed; Text is refused; Spread, Half and Name as apply
  await pick('Row');
  await pick('Pyramid 2');
  await bar.getByRole('button', { name: 'Edit…' }).click();
  const sheet = page.getByRole('dialog');
  await expect(sheet.getByLabel('Kind')).toHaveValue('');
  await expect(sheet.getByLabel('Snap', { exact: true })).toHaveCount(0);
  await sheet.getByLabel('Kind').selectOption('text');
  await expect(sheet.getByTestId('kind-refused')).toContainText('Row');
  await expect(sheet.getByRole('button', { name: 'Save', exact: true })).toBeDisabled();
  await sheet.getByLabel('Kind').selectOption('spread');
  await sheet.getByLabel('Name as').fill('Lane');
  await sheet.getByLabel('Width').selectOption('half');
  await sheet.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(sheet).toHaveCount(0);
  await expect(region('Lane 1')).toBeVisible();
  await expect(region('Lane 2')).toBeVisible();
  // board order: Pyramid 2 (empty) came before Row (one card)
  await expect(region('Lane 1').locator('[data-h]')).toHaveCount(0);
  await expect(region('Lane 2').locator('[data-h]')).toHaveCount(1);

  // Edit Pyramid and Lane 2 to Spread warns about Pyramid's spots
  await bar.getByRole('button', { name: 'Clear' }).click();
  await pick('Pyramid');
  await pick('Lane 2');
  await bar.getByRole('button', { name: 'Edit…' }).click();
  await sheet.getByLabel('Kind').selectOption('spread');
  await expect(sheet.getByTestId('kind-warning')).toHaveText(
    '1 free zone will lose their card spots and positions.',
  );
  await sheet.getByRole('button', { name: 'Cancel' }).click();
  await bar.getByRole('button', { name: 'Clear' }).click();

  // Remove empty zones: only Lane 1 goes
  await page.getByRole('button', { name: 'Remove empty zones' }).click();
  await expect(sheet.getByLabel('Empty zones').locator('li')).toHaveText(['Lane 1']);
  await sheet.getByRole('button', { name: 'Remove 1 zone' }).click();
  await expect(sheet).toHaveCount(0);
  await expect(region('Lane 1')).toHaveCount(0);
  await expect(region('Lane 2')).toBeVisible();
  await expect(region('Stock')).toBeVisible();
  await expect(region('Pyramid')).toBeVisible();
  await settle(page);
  await ctx.close();
});
