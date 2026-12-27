import { test, expect } from '@playwright/test';
import { barAction, settle } from './table-helpers';
import { table } from './free-helpers';

test('zone-library-groups: two zones saved as a group from the selection bar come back together, in order, empty and numbered; one Undo removes both (phone)', async ({
  browser,
}) => {
  test.setTimeout(90_000);
  const { ctx, page } = await table(browser, 'off');
  const group = `Board ${Date.now() % 100000}`;
  const region = (n: string) => page.getByRole('region', { name: n, exact: true });
  const pick = (n: string) => region(n).locator('.dk-zh b').click();
  const bar = page.getByRole('toolbar', { name: 'Zone selection' });
  await page.getByRole('button', { name: 'Edit', exact: true }).click();

  await pick('Pyramid');
  await pick('Row');
  // the bar stays on one line: overflow goes under More…
  const b = (await bar.boundingBox())!;
  expect(b.height).toBeLessThan(80);
  expect(await bar.evaluate((el) => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
  await barAction(page, 'Save…');
  const sheet = page.getByRole('dialog');
  await expect(sheet.getByText('Pyramid, Row')).toBeVisible();
  await sheet.getByLabel('Saved group name').fill(group);
  await sheet.getByRole('button', { name: 'Save group' }).click();
  await expect(sheet.getByRole('status').filter({ hasText: `Saved ${group} to My zones` })).toBeVisible();
  await sheet.getByRole('button', { name: 'Done' }).click();
  await bar.getByRole('button', { name: 'Clear' }).click();

  // add it back from Add zone
  await page.getByRole('button', { name: '+ Add zone' }).click();
  await page.getByRole('radio', { name: 'From My zones' }).click();
  await expect(page.getByLabel('My zones').getByText('Group of 2 zones: Pyramid, Row')).toBeVisible();
  await page.getByRole('button', { name: `Add ${group}` }).click();
  await expect(page.getByRole('status').filter({ hasText: `Added ${group}` })).toBeVisible();
  await page.getByRole('dialog').getByRole('button', { name: 'Close' }).click();
  await settle(page);
  const names = await page
    .locator('.dk-zones .dk-zone')
    .evaluateAll((els) => els.map((e) => e.getAttribute('aria-label')));
  expect(names.slice(-2)).toEqual(['Pyramid 2', 'Row 2']);
  await expect(region('Row 2').locator('[data-h]')).toHaveCount(0);

  // one Undo removes both
  await page.getByRole('button', { name: 'Undo' }).click();
  await expect(region('Pyramid 2')).toHaveCount(0);
  await expect(region('Row 2')).toHaveCount(0);
  await ctx.close();
});
