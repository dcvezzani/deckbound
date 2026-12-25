import { test, expect, type Page } from '@playwright/test';
import { newPlayer, createTable, PHONE } from './helpers';
import { line, settle, touchPath } from './table-helpers';

// swipe-down-panels e2e
async function swipe(p: Page, at: { x: number; y: number }, dy: number) {
  await touchPath(p, line(at, { x: at.x, y: at.y + dy }, 10), { stepMs: 30 });
}

test('a footer panel closes when swiped down from its header, or from its content at the top; a short drag springs back (phone)', async ({
  browser,
}) => {
  test.setTimeout(90_000);
  const { ctx, page: dave } = await newPlayer(browser, 'Dave', PHONE);
  await createTable(dave, `Swipe ${Date.now() % 100000}`, { deck: 'builtin-standard-52' });
  // log entries enough to scroll
  for (let i = 0; i < 14; i++) {
    await dave.getByTestId('pile-Standard 52').click();
    await dave.getByRole('button', { name: 'Shuffle' }).click();
    await expect(dave.getByRole('dialog')).toHaveCount(0);
  }
  await settle(dave);
  const log = dave.getByRole('region', { name: 'log panel' });
  const open = async () => {
    await dave.getByRole('button', { name: 'Log', exact: true }).click();
    await expect(log).toBeVisible();
    await settle(dave);
  };
  await open();
  const grab = async () => {
    const b = (await dave.getByTestId('panel-grab').boundingBox())!;
    return { x: b.x + b.width / 2 + 60, y: b.y + 14 };
  };
  const h = (await log.boundingBox())!.height;

  // a short drag on the header springs back
  await swipe(dave, await grab(), 30);
  await dave.waitForTimeout(300);
  await expect(log).toBeVisible();
  // past a third of its height, it closes
  await swipe(dave, await grab(), h / 2);
  await expect(log).toHaveCount(0);

  // scrolled down, a swipe down on the content does not close it
  await open();
  const body = log.locator('.dk-drawer-body');
  expect(await body.evaluate((el) => el.scrollHeight > el.clientHeight)).toBe(true);
  await body.evaluate((el) => (el.scrollTop = el.scrollHeight));
  const bb = (await body.boundingBox())!;
  const mid = { x: bb.x + bb.width / 2, y: bb.y + 40 };
  await swipe(dave, mid, h / 2);
  await dave.waitForTimeout(300);
  await expect(log).toBeVisible();
  // at the top, it does
  await body.evaluate((el) => (el.scrollTop = 0));
  await swipe(dave, mid, h / 2);
  await expect(log).toHaveCount(0);
  // log-rewind: swiping over log entries does not open the go-back sheet
  await expect(dave.getByRole('dialog')).toHaveCount(0);
  await ctx.close();
});
