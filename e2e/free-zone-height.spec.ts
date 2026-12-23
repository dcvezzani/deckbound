import { test, expect, type Page } from '@playwright/test';
import { settle } from './table-helpers';
import { table, freeBox, pyramidCards, carry, layThree } from './free-helpers';

const height = async (page: Page) => (await freeBox(page)).height;
const handle = (page: Page) => page.getByRole('slider', { name: 'Resize Pyramid' });

async function dragHandle(page: Page, dy: number) {
  // the grip sits on the zone's bottom edge: bring it to the middle of the screen, clear of the hand
  await handle(page).evaluate((e) => e.scrollIntoView({ block: 'center' }));
  const b = (await handle(page).boundingBox())!;
  const x = b.x + b.width / 2;
  const y = b.y + b.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  for (let i = 1; i <= 8; i++) await page.mouse.move(x, y + (dy * i) / 8);
  await page.mouse.up();
  await settle(page);
}

test('free-zone-height: the handle resizes the zone (not below its cards), a double tap fits it again, and Lock height freezes it with cards stopping at the edge (phone)', async ({
  browser,
}) => {
  test.setTimeout(90_000);
  const { ctx, page } = await table(browser, 'off');
  // a card near the top
  const box0 = await freeBox(page);
  await carry(page, box0.x + box0.width * 0.3, box0.y + 100);
  await expect(pyramidCards(page)).toHaveCount(1);
  const fit = await height(page);

  // outside Edit there is no handle
  await expect(handle(page)).toHaveCount(0);
  await page.getByRole('button', { name: 'Edit', exact: true }).click();
  await expect(handle(page)).toBeVisible();

  // taller
  await dragHandle(page, 150);
  await expect.poll(() => height(page)).toBeGreaterThan(fit + 130);
  const tall = await height(page);

  // not shorter than its card
  await dragHandle(page, -600);
  await expect.poll(() => height(page)).toBeLessThan(tall - 100);
  expect(Math.abs((await height(page)) - fit)).toBeLessThan(4);

  // taller again, then a double tap goes back to fit
  await dragHandle(page, 150);
  await expect.poll(() => height(page)).toBeGreaterThan(fit + 130);
  await handle(page).evaluate((e) => e.scrollIntoView({ block: 'center' }));
  await handle(page).click();
  await page.waitForTimeout(150);
  await handle(page).click();
  await expect.poll(() => height(page)).toBeLessThan(fit + 4);

  // taller, then lock it
  await dragHandle(page, 60);
  await expect.poll(() => height(page)).toBeGreaterThan(fit + 40);
  const locked = await height(page);
  await page.getByRole('button', { name: 'Edit Pyramid' }).click();
  await page.getByLabel('Lock height').check();
  await page.getByRole('dialog').getByRole('button', { name: 'Save', exact: true }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(handle(page)).toHaveCount(0);
  expect(Math.abs((await height(page)) - locked)).toBeLessThan(3);
  await page.getByRole('button', { name: 'Done', exact: true }).first().click();
  await settle(page);

  // a card dropped at the bottom edge stays inside it, and the zone keeps its height (unlocked, it would grow)
  await page.getByRole('button', { name: 'Collapse your hand' }).click();
  await page.evaluate(() => document.querySelector('.dk-board')?.scrollTo(0, 0));
  await settle(page);
  const b = await freeBox(page);
  await carry(page, b.x + b.width * 0.6, b.y + b.height - 3);
  await expect(pyramidCards(page)).toHaveCount(2);
  const card = (await pyramidCards(page).nth(1).boundingBox())!;
  const after = await freeBox(page);
  expect(Math.abs(after.height - locked)).toBeLessThan(3);
  expect(card.y + card.height).toBeLessThanOrEqual(after.y + after.height + 1);

  // unlocking brings the handle back
  await page.getByRole('button', { name: 'Edit', exact: true }).click();
  await page.getByRole('button', { name: 'Edit Pyramid' }).click();
  await page.getByLabel('Lock height').uncheck();
  await page.getByRole('dialog').getByRole('button', { name: 'Save', exact: true }).click();
  await expect(handle(page)).toBeVisible();
  await ctx.close();
});

test('keep-spots-on-zone-save: turning on Lock height and saving leaves the cards where they were (phone)', async ({
  browser,
}) => {
  const { ctx, page } = await table(browser, 'off');
  await layThree(page);
  const spots = () =>
    pyramidCards(page).evaluateAll((els) =>
      els.map((e) => `${(e as HTMLElement).style.left} ${(e as HTMLElement).style.top}`),
    );
  const before = await spots();
  expect(new Set(before).size).toBe(3);
  await page.getByRole('button', { name: 'Edit', exact: true }).click();
  await page.getByRole('button', { name: 'Edit Pyramid' }).click();
  await page.getByLabel('Lock height').check();
  await page.getByRole('dialog').getByRole('button', { name: 'Save', exact: true }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await settle(page);
  expect(await spots()).toEqual(before);
  await ctx.close();
});
