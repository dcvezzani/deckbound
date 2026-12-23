import { test, expect } from '@playwright/test';
import { newPlayer, PHONE } from './helpers';
import { settle } from './table-helpers';
import { table, layThree, call } from './free-helpers';

test('zone-library: a zone saved to My zones is listed on Zones, pulls into the table as an empty copy with its positions, survives deleting the saved one, and is private (phone)', async ({
  browser,
}) => {
  test.setTimeout(90_000);
  const { ctx, page } = await table(browser, 'off');
  const saved = `Saved ${Date.now() % 100000}`;
  await layThree(page);

  // record positions and save the zone to My zones
  await page.getByRole('button', { name: 'Edit', exact: true }).click();
  await page.getByRole('button', { name: 'Edit Pyramid' }).click();
  await page.getByRole('button', { name: 'Use current spots as card positions' }).click();
  await expect(page.getByText('Card positions: 3')).toBeVisible();
  await page.getByRole('button', { name: 'Save to My zones…' }).click();
  await page.getByLabel('Saved zone name').fill(saved);
  await page.getByRole('button', { name: 'Save zone' }).click();
  await expect(page.getByRole('status').filter({ hasText: `Saved ${saved} to My zones` })).toBeVisible();
  await page.getByRole('dialog').getByRole('button', { name: 'Cancel' }).click();

  // pull a copy from Add zone
  await page.getByRole('button', { name: '+ Add zone' }).click();
  await page.getByRole('radio', { name: 'From My zones' }).click();
  await expect(page.getByLabel('My zones').getByText('Free, 3 positions')).toBeVisible();
  await page.getByRole('button', { name: `Add ${saved}` }).click();
  await expect(page.getByRole('status').filter({ hasText: `Added ${saved}` })).toBeVisible();
  await page.getByRole('dialog').getByRole('button', { name: 'Close' }).click();
  const copy = page.getByTestId(`row-${saved}`);
  await expect(copy).toHaveCount(1);
  await expect(copy.locator('.dk-fslot')).toHaveCount(0);
  // card-positions-on-carry: outlines show in Edit mode
  await expect(copy.locator('.dk-fpos')).toHaveCount(3);
  await page.getByRole('button', { name: 'Done', exact: true }).first().click();
  await settle(page);
  await expect(copy.locator('.dk-fpos')).toHaveCount(0);
  const tableUrl = page.url();

  // rename and delete it on the Zones page
  await page.goto('/zones');
  await expect(page.getByText('Free, 3 positions')).toBeVisible();
  await page.getByRole('button', { name: `Rename ${saved}` }).click();
  await page.getByLabel(`New name for ${saved}`).fill(`${saved} B`);
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(page.getByText(`${saved} B`)).toBeVisible();
  page.once('dialog', (d) => d.accept());
  await page.getByRole('button', { name: `Delete ${saved} B` }).click();
  await expect(page.getByText('You have no saved zones yet.')).toBeVisible();

  // the table's copy is unchanged
  await page.goto(tableUrl);
  await settle(page);
  await page.getByRole('button', { name: 'Edit', exact: true }).click();
  await expect(page.getByTestId(`row-${saved}`).locator('.dk-fpos')).toHaveCount(3);

  // another player has none
  const { ctx: c2, page: sam } = await newPlayer(browser, 'Sam', PHONE);
  expect((await call(sam, 'GET', '/api/zones', undefined)).zones).toEqual([]);
  await c2.close();
  await ctx.close();
});
