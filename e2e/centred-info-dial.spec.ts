import { test, expect } from '@playwright/test';
import { createTable, newPlayer, PHONE } from './helpers';

test('centred-info-dial, centred-leave-table: Leave table is centred; its ring opens centred across a phone screen with its whole disc on screen', async ({
  browser,
}) => {
  const { ctx, page } = await newPlayer(browser, 'Dave', PHONE);
  await createTable(page, 'Centred');
  await page.getByRole('button', { name: 'Info', exact: true }).click();
  const leave = page.getByRole('button', { name: 'Leave table' });
  await leave.scrollIntoViewIfNeeded();
  const b = (await leave.boundingBox())!;
  const vw = page.viewportSize()!.width;
  // centred-leave-table: Leave table sits in the middle, its hint below it
  expect(Math.abs(b.x + b.width / 2 - vw / 2)).toBeLessThanOrEqual(2);
  const hint = (await page.getByText('Hold and slide for Decks, Settings and markers').boundingBox())!;
  expect(hint.y).toBeGreaterThanOrEqual(b.y + b.height);
  expect(Math.abs(hint.x + hint.width / 2 - vw / 2)).toBeLessThanOrEqual(2);
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
  await page.mouse.down();
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2 - 30, { steps: 4 });
  await page.mouse.up();
  const ring = page.getByRole('menu', { name: 'Table actions' });
  await expect(ring.getByRole('menuitem', { name: 'Decks' })).toBeVisible();
  // the ring element is a point at its centre
  const c = await ring.evaluate((el) => el.getBoundingClientRect().toJSON() as { x: number; y: number });
  expect(Math.abs(c.x - vw / 2)).toBeLessThanOrEqual(1);
  // the disc (::before) lies inside the screen
  const disc = await ring.evaluate((el) => {
    const s = getComputedStyle(el, '::before');
    const r = el.getBoundingClientRect();
    return { left: r.left + parseFloat(s.left), width: parseFloat(s.width), top: r.top + parseFloat(s.top) };
  });
  expect(disc.left).toBeGreaterThanOrEqual(0);
  expect(disc.left + disc.width).toBeLessThanOrEqual(vw);
  expect(disc.top).toBeGreaterThanOrEqual(0);
  // a tap on an action still works
  await ring.getByRole('menuitem', { name: 'Show markers' }).click();
  await expect(ring.getByRole('menuitem', { name: 'Hide markers' })).toBeVisible();
  await ctx.close();
});
