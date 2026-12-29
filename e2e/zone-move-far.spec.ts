import { test, expect, type Locator, type Page } from '@playwright/test';
import { PHONE, closeAll, createTable, joinTable, newPlayer } from './helpers';

/** Presses for longer than a hold, then lets go. */
async function hold(p: Page, at: Locator) {
  await at.scrollIntoViewIfNeeded();
  const b = (await at.boundingBox())!;
  await p.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
  await p.mouse.down();
  await p.waitForTimeout(650);
  await p.mouse.up();
}

test('zone-move-far: hold an arrow to move zones halfway, first or last; a tap still moves one place', async ({
  browser,
}) => {
  const { ctx: c1, page: alex } = await newPlayer(browser, 'Alex', PHONE);
  const { ctx: c2, page: sam } = await newPlayer(browser, 'Sam', PHONE);
  await createTable(alex, 'Far moves', { deck: 'builtin-standard-52' });
  await joinTable(sam, 'Far moves');
  await alex.getByRole('button', { name: 'Edit', exact: true }).click();
  await alex.getByRole('button', { name: '+ Add zone' }).click();
  for (const n of ['Z1', 'Z2', 'Z3', 'Z4', 'Z5', 'Z6']) {
    await alex.locator('#dk-zn').fill(n);
    await alex.locator('#dk-zl').selectOption('spread');
    await alex.getByRole('button', { name: 'Add', exact: true }).click();
    await expect(alex.getByRole('region', { name: n, exact: true })).toHaveCount(1);
  }
  await alex.getByRole('dialog').getByRole('button', { name: 'Done', exact: true }).click();

  const names = (p: Page) =>
    p.locator('.dk-zones .dk-zone').evaluateAll((els) => els.map((e) => e.getAttribute('aria-label')!));
  const start = await names(alex);
  const n = start.length;
  expect(start.at(-1)).toBe('Z6');
  const place = async (z: string) => (await names(alex)).indexOf(z) + 1;
  const arrow = (z: string, way: string) =>
    alex.getByRole('button', { name: `Move ${z} ${way}`, exact: true });
  const menu = alex.locator('.dk-movemenu');
  // Sam is looking at other zones
  const seen = (z: string) => sam.getByRole('region', { name: z, exact: true }).locator('.dk-zh');
  await seen('Z2').evaluate((e) => e.scrollIntoView({ block: 'start' }));

  // halfway, again and again, until it is first; the page follows
  await hold(alex, arrow('Z6', 'earlier'));
  await expect(menu).toBeInViewport({ ratio: 1 });
  expect(await place('Z6')).toBe(n); // the hold itself moved nothing
  for (let at = n; at > 1;) {
    at = Math.floor((at - 1) / 2) + 1;
    await menu.getByRole('button', { name: 'Halfway to first' }).click();
    await expect.poll(() => place('Z6')).toBe(at);
    await expect(alex.getByRole('region', { name: 'Z6', exact: true }).locator('.dk-zh')).toBeInViewport();
  }
  await expect(menu).toHaveCount(0);
  await expect(arrow('Z6', 'earlier')).toBeDisabled();
  await expect.poll(async () => (await names(sam))[0]).toBe('Z6');
  await expect(seen('Z2')).toBeInViewport();
  await expect(seen('Z6')).not.toBeInViewport();

  // a tap moves one place and opens nothing; right-click and Escape
  await arrow('Z6', 'later').click();
  await expect.poll(() => place('Z6')).toBe(2);
  await expect(menu).toHaveCount(0);
  await arrow('Z6', 'later').click({ button: 'right' });
  await expect(menu).toBeVisible();
  await alex.keyboard.press('Escape');
  await expect(menu).toHaveCount(0);
  await arrow('Z6', 'later').press('Enter');
  await expect.poll(() => place('Z6')).toBe(3);
  await hold(alex, arrow('Z6', 'later'));
  await menu.getByRole('button', { name: 'Last', exact: true }).click();
  await expect.poll(() => place('Z6')).toBe(n);
  await expect(menu).toHaveCount(0);
  await expect(alex.getByRole('region', { name: 'Z6', exact: true }).locator('.dk-zh')).toBeInViewport();
  expect(await names(alex)).toEqual(start);

  // two selected zones from the bar, then one Undo
  for (const z of ['Z5', 'Z6'])
    await alex.getByRole('region', { name: z, exact: true }).locator('.dk-zh b').click();
  const bar = alex.getByRole('toolbar', { name: 'Zone selection' });
  await hold(alex, bar.getByRole('button', { name: 'Move selected zones earlier' }));
  await expect(menu).toBeInViewport({ ratio: 1 });
  await menu.getByRole('button', { name: 'First', exact: true }).click();
  await expect.poll(async () => (await names(alex)).slice(0, 2)).toEqual(['Z5', 'Z6']);
  await alex.getByRole('button', { name: /^Undo/ }).click();
  await expect.poll(() => names(alex)).toEqual(start);

  // the same moves in Move to…
  await bar.getByRole('button', { name: 'More…' }).click();
  await alex.getByRole('button', { name: 'Move to…' }).click();
  await alex.getByRole('button', { name: 'Halfway to the start' }).click();
  await expect.poll(() => place('Z5')).toBe(Math.floor((n - 2) / 2) + 1);
  await closeAll(c1, c2);
});
