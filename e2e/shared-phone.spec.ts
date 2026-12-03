import { test, expect, type Page } from '@playwright/test';
import { newPlayer, createTable, joinTable, PHONE } from './helpers';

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

  // no switcher until the phone has a guest
  await expect(dave.page.getByTestId('switch-player')).toHaveCount(0);
  await addGuest(dave.page, 'Sally');
  await expect(remy.page.getByTestId('seat-Sally')).toContainText('shared phone');
  await expect(remy.page.getByTestId('seat-Sally')).not.toContainText('away');

  // Dave hands the phone to Sally: a cover first, then Sally's own view
  await dave.page.getByRole('button', { name: 'Switch player' }).click();
  await expect(cover(dave.page)).toContainText("Who's playing?");
  await dave.page.getByRole('button', { name: 'Sally', exact: true }).click();
  await expect(cover(dave.page)).toContainText('Pass the phone to');
  await expect(dave.page.getByTestId('row-hand')).toHaveCount(0);
  await dave.page.getByRole('button', { name: /I'm Sally/ }).click();
  await expect(dave.page.getByTestId('seat-Sally')).toContainText('(you)');
  await expect(remy.page.getByTestId('seat-Dave')).toContainText('shared phone');
  await expect(dave.page.getByTestId('mode-chip')).toHaveText('Real-time');
  await expect(dave.page.getByTestId('turn-bar')).toHaveCount(0);

  // and back to Dave's own view
  await dave.page.getByRole('button', { name: 'Switch player' }).click();
  await dave.page.getByRole('button', { name: 'Dave', exact: true }).click();
  await dave.page.getByRole('button', { name: /I'm Dave/ }).click();
  await expect(dave.page.getByTestId('seat-Dave')).toContainText('(you)');
  await expect(remy.page.getByTestId('seat-Sally')).toContainText('shared phone');
  await expect(dave.page.getByTestId('mode-chip')).toHaveText('Real-time');
  await Promise.all([dave.ctx.close(), remy.ctx.close()]);
});
