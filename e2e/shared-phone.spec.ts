import { test, expect, type Page } from '@playwright/test';
import { newPlayer, createTable, joinTable, PHONE } from './helpers';
import { settle, touchPath } from './table-helpers';

/** Press and hold a player chip (opens the player menu). */
async function holdChip(page: Page, name: string) {
  await settle(page);
  // the chip row scrolls sideways: bring the chip on screen first
  await page.getByTestId(`seat-${name}`).scrollIntoViewIfNeeded();
  const b = (await page.getByTestId(`seat-${name}`).boundingBox())!;
  await touchPath(page, [{ x: b.x + b.width / 2, y: b.y + b.height / 2 }], { holdMs: 750 });
}

const cover = (p: Page) => p.getByTestId('handoff-cover');

async function addGuest(page: Page, name: string) {
  await page.getByRole('button', { name: 'Table settings' }).click();
  await page.getByLabel('Name of a player on this phone').fill(name);
  await page.getByRole('button', { name: 'Add player on this phone' }).click();
  await expect(page.getByTestId(`phone-guest-${name}`)).toBeVisible();
  await page.keyboard.press('Escape');
}

test('Switch player hands a shared phone to a guest and back in real-time mode; others see "shared phone", not "away"', async ({
  browser,
}) => {
  test.setTimeout(90_000);
  const dave = await newPlayer(browser, 'Dave', PHONE);
  const remy = await newPlayer(browser, 'Remy', PHONE);
  await createTable(dave.page, 'Phone table', { deck: 'builtin-standard-52' });
  await joinTable(remy.page, 'Phone table');

  // no separate switch button: switching lives in the player menu
  await expect(dave.page.getByTestId('switch-player')).toHaveCount(0);
  await addGuest(dave.page, 'Sally');
  await expect(remy.page.getByTestId('seat-Sally')).toContainText('shared phone');
  await expect(remy.page.getByTestId('seat-Sally')).not.toContainText('away');

  // Dave holds Sally's chip and switches the phone to her: a cover first, then Sally's own view
  await holdChip(dave.page, 'Sally');
  await dave.page.getByRole('button', { name: 'Switch the phone to Sally' }).click();
  await expect(cover(dave.page)).toContainText('Pass the phone to');
  await expect(dave.page.getByTestId('row-hand')).toHaveCount(0);
  await dave.page.getByRole('button', { name: /I'm Sally/ }).click();
  await expect(dave.page.getByTestId('seat-Sally')).toContainText('(you)');
  await expect(remy.page.getByTestId('seat-Dave')).toContainText('shared phone');
  await expect(dave.page.getByTestId('mode-chip')).toHaveText('Real-time');
  await expect(dave.page.getByTestId('turn-bar')).toHaveCount(0);

  // Sally holds Dave's chip to give it back; her own chip offers Who's playing
  await holdChip(dave.page, 'Sally');
  await expect(dave.page.getByRole('button', { name: "Who's playing?" })).toBeVisible();
  await dave.page.keyboard.press('Escape');
  await holdChip(dave.page, 'Dave');
  await dave.page.getByRole('button', { name: 'Switch the phone to Dave' }).click();
  await dave.page.getByRole('button', { name: /I'm Dave/ }).click();
  await expect(dave.page.getByTestId('seat-Dave')).toContainText('(you)');
  await expect(remy.page.getByTestId('seat-Sally')).toContainText('shared phone');
  await expect(dave.page.getByTestId('mode-chip')).toHaveText('Real-time');
  await Promise.all([dave.ctx.close(), remy.ctx.close()]);
});
