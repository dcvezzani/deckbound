import { test, expect, type Page } from '@playwright/test';
import { newPlayer, createTable, draw, handCards } from './helpers';
import { settle } from './table-helpers';

const center = async (loc: ReturnType<Page['locator']>) => {
  await loc.scrollIntoViewIfNeeded();
  const b = (await loc.boundingBox())!;
  return { x: b.x + b.width / 2, y: b.y + b.height / 2 };
};

test('pile-top-stays-on-top: a whole hand dropped on a pile puts its last card on top, the one before it next', async ({
  browser,
}) => {
  const { ctx, page } = await newPlayer(browser, 'Dave');
  await createTable(page, `Gather ${Date.now() % 100000}`, { deck: 'builtin-standard-52' });
  await draw(page, 'Standard 52', 4);
  const names = await handCards(page).evaluateAll((e) => e.map((x) => x.getAttribute('aria-label')!));
  for (let i = 0; i < 4; i++) await handCards(page).nth(i).click();
  await expect(page.getByText('4 selected').first()).toBeVisible();

  const c = await center(handCards(page).last());
  const to = await center(page.getByRole('region', { name: 'Discard' }));
  await page.mouse.move(c.x, c.y);
  await page.mouse.down();
  await page.mouse.move(c.x, c.y - 60, { steps: 6 });
  await page.mouse.move(to.x, to.y, { steps: 10 });
  await page.mouse.up();
  await settle(page);
  await expect(handCards(page)).toHaveCount(0);

  // the pile shows the hand's last card on top
  await expect(page.getByTestId('pile-Discard').locator('[data-h]').first()).toHaveAttribute(
    'aria-label',
    names[3],
  );
  // the pile's fan is drawn bottom to top, its right end the top card: the hand's order, last card on top
  await page.getByTestId('pile-Discard').click();
  await page.getByRole('button', { name: 'Select all' }).click();
  const fan = await page
    .getByTestId('fan-Discard')
    .locator('[data-h]')
    .evaluateAll((e) => e.map((x) => x.getAttribute('aria-label')!));
  expect(fan).toEqual(names);
  await ctx.close();
});
