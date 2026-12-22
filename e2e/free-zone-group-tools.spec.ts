import { test, expect, type Page } from '@playwright/test';
import { lastLog, settle, touchPath, line } from './table-helpers';
import { table, freeBox, pyramidCards, layThree, pickAll } from './free-helpers';

// free-zone-group-tools e2e
const boxes = async (page: Page) => {
  await settle(page);
  const n = await pyramidCards(page).count();
  return Promise.all([...Array(n).keys()].map(async (i) => (await pyramidCards(page).nth(i).boundingBox())!));
};
const panel = (page: Page) => page.getByRole('group', { name: 'Align', exact: true });

async function selectThree(page: Page) {
  await layThree(page);
  await pickAll(page, 'row-Pyramid');
  await expect(page.getByTestId('selection-count')).toContainText('3');
}

test('a selected free-zone card is not lifted (phone)', async ({ browser }) => {
  const { ctx, page } = await table(browser, 'off');
  await layThree(page);
  const before = (await boxes(page))[0];
  const c = pyramidCards(page).first();
  await page.touchscreen.tap(before.x + before.width / 2, before.y + 10);
  await expect(page.getByTestId('selection-count')).toContainText('1');
  await expect(c.locator('.card')).toHaveClass(/dk-sel/);
  const after = (await boxes(page))[0];
  const card = (await c.locator('.card').boundingBox())!;
  expect(Math.abs(card.y - after.y)).toBeLessThan(1);
  expect(Math.abs(after.y - before.y)).toBeLessThan(1);
  await ctx.close();
});

test('Align to Zone centres the selection as one block, keeping its spacing (phone)', async ({ browser }) => {
  const { ctx, page } = await table(browser, 'off');
  await selectThree(page);
  const before = await boxes(page);
  await page.getByRole('button', { name: 'Align', exact: true }).click();
  await panel(page).getByRole('radio', { name: 'Zone' }).click();
  await expect(panel(page).getByRole('button', { name: 'Space across' })).toBeDisabled();
  await panel(page).getByRole('button', { name: 'Center' }).click();
  await expect.poll(async () => Math.round((await boxes(page))[0].x - before[0].x)).not.toBe(0);
  const after = await boxes(page);
  for (let i = 1; i < 3; i++) expect(after[i].x - after[0].x).toBeCloseTo(before[i].x - before[0].x, 0);
  const z = await freeBox(page);
  const left = Math.min(...after.map((b) => b.x));
  const right = Math.max(...after.map((b) => b.x + b.width));
  expect(Math.abs((left + right) / 2 - (z.x + z.width / 2))).toBeLessThan(2);
  await ctx.close();
});

test('the Move arrows step the selection 1px; the steps share one log line and one Undo (phone)', async ({
  browser,
}) => {
  const { ctx, page } = await table(browser, 'off');
  await selectThree(page);
  const before = await boxes(page);
  await page.getByRole('button', { name: 'Align', exact: true }).click();
  const right = panel(page).getByRole('button', { name: 'Move right' });
  for (let i = 0; i < 3; i++) {
    await right.click();
    await page.waitForTimeout(150);
  }
  await expect.poll(async () => Math.round((await boxes(page))[0].x - before[0].x)).toBe(3);
  const after = await boxes(page);
  for (let i = 0; i < 3; i++) expect(after[i].x - before[i].x).toBeCloseTo(3, 0);
  await panel(page).getByRole('button', { name: 'Close Align' }).click();
  await page.getByRole('button', { name: 'Clear', exact: true }).click();
  await page.getByRole('button', { name: 'Log', exact: true }).click();
  await expect(
    page.getByLabel('Table log').locator('li', { hasText: 'Dave moved 3 cards in Pyramid' }),
  ).toHaveCount(1);
  await page.getByRole('button', { name: 'Log', exact: true }).click();
  await page.getByRole('button', { name: 'Undo' }).click();
  await expect.poll(async () => Math.round((await boxes(page))[0].x - before[0].x)).toBe(0);
  await ctx.close();
});

test('Bring to front draws the selected card on top; Send to back beneath (phone)', async ({ browser }) => {
  const { ctx, page } = await table(browser, 'off');
  await layThree(page);
  const first = (await boxes(page))[0];
  await page.touchscreen.tap(first.x + first.width / 2, first.y + 10);
  await page.getByRole('button', { name: 'Align', exact: true }).click();
  await panel(page).getByRole('button', { name: 'Bring to front' }).click();
  await expect.poll(async () => Math.round((await boxes(page)).at(-1)!.x)).toBe(Math.round(first.x));
  await panel(page).getByRole('button', { name: 'Send to back' }).click();
  await expect.poll(async () => Math.round((await boxes(page))[0].x)).toBe(Math.round(first.x));
  await panel(page).getByRole('button', { name: 'Close Align' }).click();
  await page.getByRole('button', { name: 'Clear', exact: true }).click();
  expect(await lastLog(page)).toContain('Dave sent 1 card to the back in Pyramid');
  await ctx.close();
});

test('a dragged selection keeps its shape, and a drop low in the zone grows it (phone)', async ({
  browser,
}) => {
  const { ctx, page } = await table(browser, 'off');
  await selectThree(page);
  await page.getByRole('button', { name: 'Align', exact: true }).click();
  await panel(page).getByRole('button', { name: 'Top', exact: true }).click();
  await panel(page).getByRole('button', { name: 'Close Align' }).click();
  await page.getByTestId('row-Pyramid').evaluate((el) => el.scrollIntoView({ block: 'center' }));
  const before = await boxes(page);
  const z = await freeBox(page);
  // carry the middle card (all three are selected, so all three go) near the zone's bottom
  const mid = before[1];
  const from = { x: mid.x + mid.width / 2, y: mid.y + mid.height / 2 };
  const cdp = await touchPath(
    page,
    [from, ...line({ x: from.x, y: from.y - 30 }, { x: from.x, y: z.y + z.height - 6 }, 14)],
    {
      release: false,
    },
  );
  await expect(page.getByTestId('drop-outline')).toHaveCount(3);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await expect
    .poll(async () => Math.round((await freeBox(page)).height))
    .toBeGreaterThan(Math.round(z.height));
  const after = await boxes(page);
  for (let i = 1; i < 3; i++) {
    expect(after[i].x - after[0].x).toBeCloseTo(before[i].x - before[0].x, 0);
    expect(after[i].y - after[0].y).toBeCloseTo(before[i].y - before[0].y, 0);
  }
  await ctx.close();
});

test('align-panel-see-through: the panel is dark and slightly see-through; it fades while an arrow is held, the arrow staying solid (phone)', async ({
  browser,
}) => {
  const { ctx, page } = await table(browser, 'off');
  await selectThree(page);
  await page.getByRole('button', { name: 'Align', exact: true }).click();
  const p = page.getByTestId('align-panel');
  const style = await p.evaluate((el) => {
    const b = el.querySelector('.dk-align-row button')!;
    return { panel: getComputedStyle(el).backgroundColor, button: getComputedStyle(b).backgroundColor };
  });
  expect(style.panel).toBe('rgba(10, 24, 18, 0.8)');
  expect(style.button).toBe('rgba(255, 255, 255, 0.09)');
  await expect(panel(page).getByRole('radio', { name: 'Each other' })).toHaveAttribute(
    'aria-checked',
    'true',
  );
  // hold Move right
  const arrow = panel(page).getByRole('button', { name: 'Move right' });
  const a = (await arrow.boundingBox())!;
  await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2);
  await page.mouse.down();
  await expect(p).toHaveAttribute('data-fade', '');
  await expect(arrow).toHaveAttribute('data-live', '');
  await expect
    .poll(() =>
      panel(page)
        .getByRole('button', { name: 'Top', exact: true })
        .evaluate((e) => getComputedStyle(e).opacity),
    )
    .toBe('0.15');
  expect(await arrow.evaluate((e) => getComputedStyle(e).opacity)).toBe('1');
  await page.mouse.up();
  await expect(p).not.toHaveAttribute('data-fade', '', { timeout: 3000 });
  await ctx.close();
});
