import { test, expect } from '@playwright/test';
import { newPlayer, createTable, joinTable, draw, handCards } from './helpers';
import { settle } from './table-helpers';

test('log-rewind: Dave taps a log entry, confirms, and the table goes back three actions; Sam is told; Undo restores it', async ({
  browser,
}) => {
  test.setTimeout(90_000);
  const name = `Rewind ${Date.now() % 100000}`;
  const { ctx, page: dave } = await newPlayer(browser, 'Dave');
  await createTable(dave, name, { deck: 'builtin-standard-52' });
  const { ctx: c2, page: sam } = await newPlayer(browser, 'Sam');
  await joinTable(sam, name);
  await settle(dave);

  await draw(dave, 'Standard 52', 1);
  await draw(dave, 'Standard 52', 1);
  await draw(sam, 'Standard 52', 1);
  await draw(dave, 'Standard 52', 1);
  await expect(handCards(dave)).toHaveCount(3);
  await expect(handCards(sam)).toHaveCount(1);

  // the first draw is the oldest entry that can be gone back to; the newest cannot
  await dave.getByRole('button', { name: 'Log', exact: true }).click();
  const log = dave.getByLabel('Table log');
  const goBack = log.getByRole('button', { name: /^Go back to: You drew/ });
  await expect(goBack).toHaveCount(2);
  await expect(log.locator('li').first().getByRole('button')).toHaveCount(0);
  await goBack.last().click();

  const sheet = dave.getByRole('dialog');
  await expect(sheet.getByText('This undoes 3 actions:')).toBeVisible();
  await expect(sheet.getByLabel('Actions undone').locator('li')).toHaveCount(3);
  // Cancel changes nothing
  await sheet.getByRole('button', { name: 'Cancel' }).click();
  await expect(handCards(dave)).toHaveCount(3);
  await goBack.last().click();
  await sheet.getByRole('button', { name: 'Go back', exact: true }).click();
  await expect(sheet).toHaveCount(0);

  await expect(handCards(dave)).toHaveCount(1);
  await expect(handCards(sam)).toHaveCount(0);
  await expect(sam.getByText(/Dave went back to “Dave drew .*”, undoing 3 actions/).first()).toBeVisible();
  await expect(log.locator('li').first()).toContainText('Dave went back to');

  // Undo puts it all back
  await dave.getByRole('button', { name: 'Undo' }).click();
  await expect(handCards(dave)).toHaveCount(3);
  await expect(handCards(sam)).toHaveCount(1);
  await c2.close();
  await ctx.close();
});
