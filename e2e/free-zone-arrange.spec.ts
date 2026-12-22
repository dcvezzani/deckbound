import { test, expect } from '@playwright/test';
import { stripCenters, lastLog, settle, touchPath, line } from './table-helpers';
import { table, freeBox, pyramidCards, carry, layThree, pickAll } from './free-helpers';

// free-zone-arrange e2e
test('a card carried past a free zone’s edge lands inside, on the outline shown (phone)', async ({
  browser,
}) => {
  const { ctx, page } = await table(browser, 'off');
  const box = await freeBox(page);
  // positions are compared within the zone's box, measured each time (the board may scroll a little meanwhile)
  type Box = { x: number; y: number; width: number; height: number };
  let outline: Box | null = null;
  let during: Box | null = null;
  await carry(page, box.x + box.width - 4, box.y + box.height * 0.6, async () => {
    const o = page.getByTestId('drop-outline');
    await expect(o).toHaveCount(1);
    // the last finger move may still be rendering: read once the outline stops moving
    let last = '';
    await expect
      .poll(async () => {
        const now = JSON.stringify(await o.boundingBox());
        const still = now === last;
        last = now;
        return still;
      })
      .toBe(true);
    outline = await o.boundingBox();
    during = await freeBox(page);
  });
  const o = outline!;
  const b1 = during!;
  expect(o.x + o.width).toBeLessThanOrEqual(b1.x + b1.width + 0.5);
  expect(o.y + o.height).toBeLessThanOrEqual(b1.y + b1.height + 0.5);
  await expect(pyramidCards(page)).toHaveCount(1);
  await expect(page.getByTestId('drop-outline')).toHaveCount(0);
  const landed = (await pyramidCards(page).last().locator('.card').boundingBox())!;
  const b2 = await freeBox(page);
  expect(Math.abs(landed.x - b2.x - (o.x - b1.x))).toBeLessThan(2);
  expect(Math.abs(landed.y - b2.y - (o.y - b1.y))).toBeLessThan(2);
  await ctx.close();
});

test('snapping to a card lines it up with a guide; a zone set to Cards and grid shows dots and lands on them (phone)', async ({
  browser,
}) => {
  const { ctx, page } = await table(browser, 'grid');
  const box = await freeBox(page);
  await carry(page, box.x + box.width * 0.2, box.y + box.height * 0.6);
  const first = (await pyramidCards(page).first().locator('.card').boundingBox())!;
  const cardH = first.height;
  // the finger sits below the ghost's card: aim the card's top 5px below the first card's top, well to the right
  const fy = first.y + 5 + (96 / (64 * 1.4)) * cardH;
  await carry(page, box.x + box.width * 0.75, fy, async () => {
    await expect(page.getByTestId('snap-guide').first()).toBeVisible();
    expect(await page.locator('.dk-gdot').count()).toBeGreaterThan(4);
  });
  const landed = (await pyramidCards(page).last().locator('.card').boundingBox())!;
  expect(Math.abs(landed.y - first.y)).toBeLessThan(1.5);
  // across, no card is near: it sits on the half-card grid
  const step = first.width / 2;
  const off = (landed.x - box.x) / step;
  expect(Math.abs(off - Math.round(off))).toBeLessThan(0.05);
  await ctx.close();
});

test('Align lines up and spaces selected free-zone cards; no Align across zones (phone)', async ({
  browser,
}) => {
  const { ctx, page } = await table(browser, 'off');
  await layThree(page);
  await pickAll(page, 'row-Pyramid');
  await expect(page.getByTestId('selection-count')).toContainText('3');
  await page.getByRole('button', { name: 'Align', exact: true }).click();
  const panel = page.getByRole('group', { name: 'Align' });
  await panel.getByRole('button', { name: 'Bottom', exact: true }).click();
  await settle(page);
  const tops = async () =>
    Promise.all([0, 1, 2].map(async (i) => (await pyramidCards(page).nth(i).boundingBox())!.y));
  await expect.poll(async () => new Set((await tops()).map((t) => Math.round(t))).size).toBe(1);
  const lefts = async () =>
    (await Promise.all([0, 1, 2].map(async (i) => (await pyramidCards(page).nth(i).boundingBox())!.x))).sort(
      (a, b) => a - b,
    );
  const before = await lefts();
  // spread them out, then even the gaps
  await panel.getByRole('button', { name: 'Right', exact: true }).click();
  await settle(page);
  await expect.poll(async () => new Set((await lefts()).map((t) => Math.round(t))).size).toBe(1);
  expect((await lefts())[0]).toBeCloseTo(before[2], 0);
  await panel.getByRole('button', { name: 'Close Align' }).click();
  await page.getByRole('button', { name: 'Clear', exact: true }).click();
  expect(await lastLog(page)).toContain('Dave aligned 3 cards in Pyramid');
  await ctx.close();
});

test('Space across evens the gaps; Align is not offered across zones (phone)', async ({ browser }) => {
  const { ctx, page } = await table(browser, 'off');
  await layThree(page);
  await pickAll(page, 'row-Pyramid');
  await page.getByRole('button', { name: 'Align', exact: true }).click();
  const panel = page.getByRole('group', { name: 'Align' });
  await panel.getByRole('button', { name: 'Space across' }).click();
  await settle(page);
  const xs = (
    await Promise.all([0, 1, 2].map(async (i) => (await pyramidCards(page).nth(i).boundingBox())!.x))
  ).sort((a, b) => a - b);
  expect(Math.abs(xs[1] - xs[0] - (xs[2] - xs[1]))).toBeLessThan(1.5);
  await panel.getByRole('button', { name: 'Close Align' }).click();
  // a card from Row joins the selection: no Align
  await page.getByTestId('row-Row').evaluate((el) => el.scrollIntoView({ block: 'center' }));
  const [r] = await stripCenters(page, 'row-Row');
  await page.touchscreen.tap(r.x, r.y);
  await expect(page.getByTestId('selection-count')).toContainText('4');
  await expect(page.getByRole('button', { name: 'Align', exact: true })).toHaveCount(0);
  await page.getByRole('button', { name: 'Clear', exact: true }).click();
  expect(await lastLog(page)).toContain('Dave spaced 3 cards in Pyramid');
  await ctx.close();
});

test('drag-ghost-free-zone-fade: the carried card is see-through over a free zone and solid over a pile (phone)', async ({
  browser,
}) => {
  const { ctx, page } = await table(browser, 'off');
  const box = await freeBox(page);
  const ghost = page.getByTestId('drag-ghost');
  await carry(page, box.x + box.width * 0.5, box.y + box.height * 0.5, async () => {
    await expect(ghost).toHaveAttribute('data-see', '');
    await expect.poll(() => ghost.evaluate((e) => getComputedStyle(e).opacity)).toBe('0.45');
    expect(await ghost.evaluate((e) => getComputedStyle(e).filter)).toBe('none');
  });
  // carried back over the Stock pile, it is solid again
  const s = (await page.getByTestId('pile-Stock').boundingBox())!;
  const z = await freeBox(page);
  const cdp = await touchPath(
    page,
    [
      { x: s.x + s.width / 2, y: s.y + s.height / 2 },
      ...line(
        { x: s.x + s.width / 2 + 6, y: s.y + s.height / 2 + 30 },
        { x: z.x + z.width / 2, y: z.y + z.height / 2 },
        10,
      ),
      ...line(
        { x: z.x + z.width / 2, y: z.y + z.height / 2 },
        { x: s.x + s.width / 2, y: s.y + s.height / 2 + 20 },
        10,
      ),
    ],
    { release: false },
  );
  await expect(ghost).not.toHaveAttribute('data-see', '');
  await expect.poll(() => ghost.evaluate((e) => getComputedStyle(e).opacity)).toBe('1');
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await ctx.close();
});

test('setup-free-zone-spots: a free zone saved as a setup comes back with its cards on the same spots (phone)', async ({
  browser,
}) => {
  test.setTimeout(90_000);
  const { ctx, page } = await table(browser, 'off');
  await layThree(page);
  const spots = () =>
    pyramidCards(page).evaluateAll((els) =>
      els.map((e) => `${(e as HTMLElement).style.left} ${(e as HTMLElement).style.top}`),
    );
  const before = await spots();
  expect(new Set(before).size).toBe(3);
  await page.getByRole('button', { name: 'Table settings' }).click();
  await page.getByRole('button', { name: 'Save table as setup…' }).click();
  await page.locator('#setup-name').fill(`Spots ${Date.now() % 100000}`);
  await page.getByRole('button', { name: 'Record and review' }).click();
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await page.getByRole('button', { name: 'Use at my table' }).click();
  page.once('dialog', (d) => d.accept());
  await page.getByRole('dialog').getByRole('button', { name: 'Apply', exact: true }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await settle(page);
  await expect(pyramidCards(page)).toHaveCount(3);
  // spots are rounded to 4 decimals when saved: compare to within half a pixel
  const after = await spots();
  const nums = (v: string) => v.split(' ').map((n) => parseFloat(n));
  after.forEach((a, i) => {
    const [ax, ay] = nums(a);
    const [bx, by] = nums(before[i]);
    expect(Math.abs(ax - bx)).toBeLessThan(0.1);
    expect(Math.abs(ay - by)).toBeLessThan(0.5);
  });
  await ctx.close();
});
