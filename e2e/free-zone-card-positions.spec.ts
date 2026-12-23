import { test, expect, type Page } from '@playwright/test';
import { settle, touchPath, line } from './table-helpers';
import { table, pyramidCards, carry, layThree, pickAll } from './free-helpers';

const outlines = (page: Page) => page.getByTestId('row-Pyramid').locator('.dk-fpos');
type Box = { x: number; y: number; width: number; height: number };
/** card-positions-on-carry: outlines show in Edit mode; measure them there, relative to the zone. */
async function measureOutlines(page: Page): Promise<Box[]> {
  await page.getByRole('button', { name: 'Edit', exact: true }).click();
  await expect(outlines(page).first()).toBeVisible();
  const z = (await page.getByTestId('row-Pyramid').boundingBox())!;
  const n = await outlines(page).count();
  const out: Box[] = [];
  for (let i = 0; i < n; i++) {
    const b = (await outlines(page).nth(i).boundingBox())!;
    out.push({ x: b.x - z.x, y: b.y - z.y, width: b.width, height: b.height });
  }
  await page.getByRole('button', { name: 'Done', exact: true }).first().click();
  await settle(page);
  return out;
}
/** Where to put the finger so the carried card's landing spot is `dx` right of an outline's top-left corner. */
async function fingerFor(page: Page, rel: Box, dx = 4) {
  const z = (await page.getByTestId('row-Pyramid').boundingBox())!;
  const b = { ...rel, x: rel.x + z.x, y: rel.y + z.y };
  return { x: b.x + b.width * 0.5 + dx, y: b.y + (96 / 89.6) * b.height + 3, box: b };
}

test('free-zone-card-positions: recorded positions outline when empty; a carried card lands exactly on one, stacks on a filled one, and ignores them with snapping off (phone)', async ({
  browser,
}) => {
  test.setTimeout(90_000);
  const { ctx, page } = await table(browser, 'off');
  await layThree(page);

  // record the three spots as card positions
  await page.getByRole('button', { name: 'Edit', exact: true }).click();
  await page.getByRole('button', { name: 'Edit Pyramid' }).click();
  await page.getByRole('button', { name: 'Use current spots as card positions' }).click();
  await expect(page.getByText('Card positions: 3')).toBeVisible();
  await expect(page.getByLabel('Snap to card positions')).toBeChecked();
  await page.getByRole('dialog').getByRole('button', { name: 'Cancel' }).click();
  await page.getByRole('button', { name: 'Done', exact: true }).first().click();
  await settle(page);
  await expect(outlines(page)).toHaveCount(0);

  // the cards go back to the Stock: no outlines during play; three in Edit mode
  await pickAll(page, 'row-Pyramid');
  const c = (await pyramidCards(page).nth(0).boundingBox())!;
  const s = (await page.getByTestId('pile-Stock').boundingBox())!;
  await touchPath(page, [
    { x: c.x + c.width / 2, y: c.y + c.height / 2 },
    ...line(
      { x: c.x + c.width / 2 + 6, y: c.y + c.height / 2 - 20 },
      { x: s.x + s.width / 2, y: s.y + s.height / 2 },
      14,
    ),
  ]);
  await settle(page);
  await expect(pyramidCards(page)).toHaveCount(0);
  await expect(outlines(page)).toHaveCount(0);
  const rel = await measureOutlines(page);
  expect(rel).toHaveLength(3);
  await expect(outlines(page)).toHaveCount(0);

  // carrying over another zone shows none; a card carried near the second position shows all three, then lands on it
  const row = (await page.getByTestId('row-Row').boundingBox())!;
  await carry(page, row.x + row.width / 2, row.y + row.height / 2, async () => {
    await expect(outlines(page)).toHaveCount(0);
  });
  const f = await fingerFor(page, rel[1]);
  await carry(page, f.x, f.y, async () => {
    await expect(outlines(page)).toHaveCount(3);
  });
  await expect(pyramidCards(page)).toHaveCount(1);
  const card = (await pyramidCards(page).nth(0).boundingBox())!;
  expect(Math.abs(card.x - f.box.x)).toBeLessThan(2.5);
  expect(Math.abs(card.y - f.box.y)).toBeLessThan(2.5);
  await expect(outlines(page)).toHaveCount(0);

  // another card carried there stacks on top (two positions are still open)
  await carry(page, f.x - 2, f.y + 2, async () => {
    await expect(outlines(page)).toHaveCount(2);
  });
  await expect(pyramidCards(page)).toHaveCount(2);
  const top = (await pyramidCards(page).nth(1).boundingBox())!;
  expect(Math.abs(top.x - card.x)).toBeLessThan(1.5);
  expect(Math.abs(top.y - card.y)).toBeLessThan(1.5);

  // with snapping off, a card carried near an open position lands where it is carried
  await page.getByRole('button', { name: 'Edit', exact: true }).click();
  await page.getByRole('button', { name: 'Edit Pyramid' }).click();
  await page.getByLabel('Snap to card positions').uncheck();
  await page.getByRole('dialog').getByRole('button', { name: 'Save', exact: true }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await page.getByRole('button', { name: 'Done', exact: true }).first().click();
  await settle(page);
  const g = await fingerFor(page, rel[0], 10);
  await carry(page, g.x, g.y);
  await expect(pyramidCards(page)).toHaveCount(3);
  const free = (await pyramidCards(page).nth(2).boundingBox())!;
  expect(Math.abs(free.x - g.box.x)).toBeGreaterThan(4);
  await ctx.close();
});
