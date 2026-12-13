import { test, expect, type Page } from '@playwright/test';
import { newPlayer, createTable, joinTable, PHONE } from './helpers';
import { dropPrivateCards, settle } from './table-helpers';

// setup-sharing e2e
const call = (page: Page, method: string, url: string, body?: unknown) =>
  page.evaluate(
    async ({ method, url, body }) => {
      const h = {
        authorization: `Bearer ${sessionStorage.getItem('vct.token')}`,
        'content-type': 'application/json',
      };
      const r = await fetch(url, {
        method,
        headers: h,
        body: body === undefined ? undefined : JSON.stringify(body),
      });
      return r.json();
    },
    { method, url, body },
  );
async function privateDeck(page: Page, name: string) {
  const d = await call(page, 'POST', '/api/decks', { name });
  await call(page, 'POST', `/api/decks/${d.id}/draft/ops`, {
    ops: [{ op: 'add', card: { name: 'Blank', count: 60, metadata: {} } }],
  });
  await call(page, 'POST', `/api/decks/${d.id}/save`, {});
  return d.id as string;
}
async function setupWithDeck(page: Page, name: string, deckId: string) {
  const s = await call(page, 'POST', '/api/setups', { name });
  await call(page, 'POST', `/api/setups/${s.id}/save`, {
    content: {
      name,
      players: { min: 1, max: 4 },
      slots: [{ id: 's1', label: 'Deck', defaultDeckId: deckId }],
      homes: { s1: 'stock' },
      zones: [
        { key: 'stock', name: 'Stock', layout: 'pile' },
        { key: 'melds', name: 'Melds', layout: 'spread', up: 2 },
      ],
      hands: { count: 5 },
      counters: [],
    },
  });
  return s.id as string;
}
const zoneOrder = (page: Page) =>
  page
    .locator('.dk-board section.dk-zone')
    .evaluateAll((els) => els.map((e) => e.getAttribute('aria-label')));

test('publish with a deck warning; another player finds, opens read-only, clones, follows the link and reports (2.1)', async ({
  browser,
}) => {
  const { ctx: c1, page: alex } = await newPlayer(browser, 'Alex', PHONE);
  const deckId = await privateDeck(alex, 'Alex deck');
  const id = await setupWithDeck(alex, 'Rummy club', deckId);
  await alex.goto(`/setups/${id}`);
  await alex.locator('#svisibility').selectOption('public');
  await expect(alex.getByRole('note')).toContainText("Other players can't use Alex deck");
  const shareUrl = await alex.getByLabel('Setup share link').inputValue();
  expect(shareUrl).toMatch(/\/s\/[\w-]+/);

  const { ctx: c2, page: sam } = await newPlayer(browser, 'Sam', PHONE);
  await sam.getByRole('button', { name: 'Setups' }).click();
  await sam.getByRole('tab', { name: 'Gallery' }).click();
  await sam.getByLabel('Search setups').fill('rum');
  await expect(sam.getByLabel('Setup gallery').getByTestId('setup-row')).toHaveCount(1);
  await sam.getByLabel('Setup gallery').getByTestId('setup-row').locator('.grow').click();
  await expect(sam.getByTestId('setup-owner')).toContainText('By Alex');
  await expect(sam.getByLabel('Zone 2 name')).toBeDisabled();
  await expect(sam.getByRole('button', { name: 'Save', exact: true })).toHaveCount(0);
  await sam.getByRole('button', { name: 'Clone' }).click();
  await expect(sam.getByRole('heading', { name: 'Rummy club' })).toBeVisible();
  await expect(sam.getByText('Cloned from Rummy club by Alex')).toBeVisible();
  await expect(sam.getByLabel('Zone 2 name')).toBeEnabled();
  // the share link opens the read-only view
  await sam.goto(new URL(shareUrl).pathname);
  await expect(sam.getByTestId('setup-owner')).toContainText('By Alex');
  // report: hidden from the gallery
  await sam.goto(`/setups/${id}`);
  sam.once('dialog', (d) => d.accept('looks like spam'));
  await sam.getByRole('button', { name: 'Report' }).click();
  await expect(sam.locator('.toast').filter({ hasText: 'reported' })).toBeVisible();
  await sam.goto('/setups');
  await sam.getByRole('tab', { name: 'Gallery' }).click();
  await sam.getByLabel('Search setups').fill('rum');
  await expect(sam.getByLabel('Setup gallery').getByText('No public setups found.')).toBeVisible();
  await Promise.all([c1.close(), c2.close()]);
});

test("built-in Klondike for a solo host; Sam applies Alex's public setup choosing his own deck; Play again (2.2)", async ({
  browser,
}) => {
  const { ctx: c1, page: alex } = await newPlayer(browser, 'Alex', PHONE);
  const deckId = await privateDeck(alex, 'Alex deck');
  const id = await setupWithDeck(alex, 'Melds', deckId);
  await call(alex, 'PUT', `/api/setups/${id}/visibility`, { visibility: 'public' });

  // solo host: built-in Klondike
  await createTable(alex, `Solo ${Date.now() % 100000}`);
  await alex.getByRole('button', { name: 'Table settings' }).click();
  await alex.getByRole('button', { name: 'Apply setup…' }).click();
  await alex
    .getByLabel('Built-in setups')
    .locator('li', { hasText: 'Klondike' })
    .getByRole('button', { name: 'Choose' })
    .click();
  alex.once('dialog', (d) => d.accept());
  await alex.getByRole('dialog').getByRole('button', { name: 'Apply', exact: true }).click();
  await expect(alex.getByRole('dialog')).toHaveCount(0);
  await settle(alex);
  await expect
    .poll(() => zoneOrder(alex))
    .toEqual(['Stock', 'Waste', 'F1', 'F2', 'F3', 'F4', 'P1', 'P2', 'P3', 'P4', 'P5', 'P6', 'P7']);
  for (let k = 1; k <= 7; k++) await expect(alex.getByTestId(`row-P${k}`).locator('[data-h]')).toHaveCount(k);

  // Sam hosts and applies Alex's public setup from the gallery search
  const { ctx: c2, page: sam } = await newPlayer(browser, 'Sam', PHONE);
  await createTable(sam, `Sam table ${Date.now() % 100000}`);
  await sam.getByRole('button', { name: 'Table settings' }).click();
  await sam.getByRole('button', { name: 'Apply setup…' }).click();
  await sam.getByLabel('Search public setups').fill('melds');
  await sam
    .getByLabel('Public setups')
    .locator('li', { hasText: 'Melds' })
    .getByRole('button', { name: 'Choose' })
    .click();
  await expect(sam.getByText("The setup's own deck isn't available to you; choose one.")).toBeVisible();
  await expect(sam.getByRole('dialog').getByRole('button', { name: 'Apply', exact: true })).toBeDisabled();
  await sam.locator('#slot-s1').selectOption({ label: 'Standard 52' });
  sam.once('dialog', (d) => d.accept());
  await sam.getByRole('dialog').getByRole('button', { name: 'Apply', exact: true }).click();
  await expect(sam.getByRole('dialog')).toHaveCount(0);
  await settle(sam);
  await expect.poll(() => zoneOrder(sam)).toEqual(['Stock', 'Melds']);
  await expect(sam.getByTestId('row-hand').locator('[data-h]')).toHaveCount(5);
  // Play again on Alex's setup reuses the deck Sam chose
  await sam.getByRole('button', { name: 'Table settings' }).click();
  sam.once('dialog', (d) => d.accept());
  await sam.getByRole('button', { name: 'Play again: Melds' }).click();
  await expect(sam.getByRole('dialog')).toHaveCount(0);
  await settle(sam);
  await sam.getByRole('button', { name: 'Log', exact: true }).click();
  await expect(
    sam.getByLabel('Table log').locator('li').filter({ hasText: 'Sam applied Melds' }),
  ).toHaveCount(2);
  await expect(sam.locator('.toast').filter({ hasText: 'choose another' })).toHaveCount(0);
  await Promise.all([c1.close(), c2.close()]);
});

test('Use at my table also works on your own setup; disabled with a hint while unsaved (2.3)', async ({
  browser,
}) => {
  const { ctx, page } = await newPlayer(browser, 'Alex', PHONE);
  const id = await setupWithDeck(page, 'Own game', 'builtin-standard-52');
  await page.goto(`/setups/${id}`);
  await expect(page.getByRole('button', { name: 'Use at my table' })).toHaveCount(0); // not hosting yet
  await page.goto('/');
  await createTable(page, `Own ${Date.now() % 100000}`);
  await page.goto(`/setups/${id}`);
  const use = page.getByRole('button', { name: 'Use at my table' });
  await expect(use).toBeEnabled();
  // an unsaved edit disables it, with the hint
  await page.getByLabel('Zone 2 name').fill('Melds edited');
  await expect(use).toBeDisabled();
  await expect(page.getByText('Save first to use it at your table')).toBeVisible();
  await page.getByRole('button', { name: 'Discard' }).click();
  await expect(use).toBeEnabled();
  // zone-arrival-face: Melds takes every card face down
  await page.getByLabel('Zone 2 face on arrival').selectOption('down');
  // compact and Drop spot too (Overlap is offered for columns only)
  await expect(page.getByLabel('Zone 2 drop spot')).toBeVisible();
  await expect(page.getByLabel('Zone 1 drop spot')).toHaveCount(0);
  await page.getByLabel('Zone 2 drop spot').selectOption('lens');
  await page.getByLabel('Zone 2 layout').selectOption('column');
  await page
    .getByRole('listitem')
    .filter({ has: page.getByLabel('Zone 2 name') })
    .getByText('Overlap')
    .click();
  await page
    .getByRole('listitem')
    .filter({ has: page.getByLabel('Zone 2 name') })
    .getByText('Compact')
    .click();
  // draw-count: the table's default draw count
  await page.locator('#sdraw').fill('2');
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(use).toBeEnabled();
  await use.click();
  await expect(page.getByRole('dialog').getByRole('heading', { name: 'Own game' })).toBeVisible();
  page.once('dialog', (d) => d.accept());
  await page.getByRole('dialog').getByRole('button', { name: 'Apply', exact: true }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await settle(page);
  await expect.poll(() => zoneOrder(page)).toEqual(['Stock', 'Melds']);
  // the zone settings arrive with it: Melds is an overlapped, compact column whose Drop spot is Lens
  await page.getByRole('button', { name: 'Edit', exact: true }).click();
  await page.getByRole('button', { name: 'Edit Melds' }).click();
  await expect(page.locator('#dk-ed')).toHaveValue('lens');
  await expect(page.locator('#dk-ef')).toHaveValue('down');
  await expect(page.getByRole('checkbox', { name: /Compact/ })).toBeChecked();
  await expect(page.getByRole('checkbox', { name: /Overlap/ })).toBeChecked();
  await page.getByRole('button', { name: 'Cancel' }).click();
  await page.getByRole('button', { name: 'Done', exact: true }).first().click();
  // the dealt cards keep their recorded faces; a card played from the hand lands face down
  const melds = page.getByTestId('row-Melds').locator('[data-h]');
  await expect(melds).toHaveCount(2);
  await expect(melds.first()).toHaveAttribute('aria-label', /of/);
  const hand = page.getByTestId('row-hand').locator('[data-h]');
  await page.getByRole('region', { name: 'Melds' }).evaluate((el) => el.scrollIntoView({ block: 'center' }));
  const to = (await page.getByRole('region', { name: 'Melds' }).boundingBox())!;
  const from = (await hand.first().boundingBox())!;
  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
  await page.mouse.down();
  await page.mouse.move(from.x + from.width / 2, from.y - 60, { steps: 6 });
  await page.mouse.move(to.x + to.width / 2, to.y + 30, { steps: 10 });
  await page.mouse.up();
  await expect(melds).toHaveCount(3);
  await expect(page.getByTestId('row-Melds').locator('[aria-label="Face-down card"]')).toHaveCount(1);
  // draw-count: the setup's default draw count arrives with it
  await page.getByTestId('pile-Stock').click();
  await expect(page.getByRole('button', { name: 'Draw 2 (hold to change)' })).toBeVisible();
  await ctx.close();
});

test('setup-areas: add an area in the editor, apply it, save the table back as a setup and apply that (3.1)', async ({
  browser,
}) => {
  const { ctx, page } = await newPlayer(browser, 'Alex', PHONE);
  const id = await setupWithDeck(page, 'Two areas', 'builtin-standard-52');
  await createTable(page, `Areas ${Date.now() % 100000}`);
  await page.goto(`/setups/${id}`);
  // no areas yet: one implicit Main with every zone
  await expect(page.getByLabel('Area 1 name')).toHaveValue('Main');
  await expect(page.getByLabel('Area 1 shows Melds')).toBeChecked();
  await expect(page.getByRole('button', { name: 'Remove area 1' })).toBeDisabled();
  await page.getByRole('button', { name: '+ Add area' }).click();
  await page.getByLabel('Area 2 name').fill('Public');
  await page.getByLabel('Area 2 shows Melds').check();
  await page.getByLabel('Area 1 shows Melds').uncheck();
  // a zone in no area is flagged
  await page.getByLabel('Area 2 shows Melds').uncheck();
  await expect(page.getByLabel('Zones').getByText('in no area')).toBeVisible();
  await page.getByLabel('Area 2 shows Melds').check();
  await expect(page.getByLabel('Zones').getByText('in no area')).toHaveCount(0);
  await page.getByRole('button', { name: 'Save', exact: true }).click();

  const apply = async () => {
    await page.getByRole('button', { name: 'Use at my table' }).click();
    page.once('dialog', (d) => d.accept());
    await page.getByRole('dialog').getByRole('button', { name: 'Apply', exact: true }).click();
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await settle(page);
    const tabs = page
      .getByRole('navigation', { name: 'Areas' })
      .locator('.dk-tab[aria-pressed]:not(:text-is("Edit"))');
    await expect(tabs).toHaveText(['Main', 'Public']);
    await expect.poll(() => zoneOrder(page)).toEqual(['Stock']);
    await tabs.nth(1).click();
    await expect.poll(() => zoneOrder(page)).toEqual(['Melds']);
  };
  await apply();

  // the table's areas are recorded by Save table as setup
  await page.getByRole('button', { name: 'Table settings' }).click();
  await page.getByRole('button', { name: 'Save table as setup…' }).click();
  await page.locator('#setup-name').fill('Recorded areas');
  await page.getByRole('button', { name: 'Record and review' }).click();
  await expect(page.getByLabel('Area 2 name')).toHaveValue('Public');
  await expect(page.getByLabel('Area 1 shows Melds')).not.toBeChecked();
  await expect(page.getByLabel('Area 2 shows Melds')).toBeChecked();
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await apply();
  await ctx.close();
});

test("setup-private-cards: the editor's switch adds a private pile and a Private area; applied, each player's pile fills, and later joiners' and a guest's too; saved back, it keeps the pile and makes no private slot", async ({
  browser,
}) => {
  test.setTimeout(90_000);
  const { ctx: c1, page: alex } = await newPlayer(browser, 'Alex', PHONE);
  const { ctx: c2, page: dave } = await newPlayer(browser, 'Dave');
  const id = await setupWithDeck(alex, 'Private play', 'builtin-standard-52');
  const name = `Private ${Date.now() % 100000}`;
  await createTable(alex, name);
  // Dave: Yes and No (no starter card); Alex keeps the starter card a new deck has
  await dropPrivateCards(dave);
  for (const text of ['Yes', 'No']) await call(dave, 'POST', '/api/private-deck/cards', { custom: { text } });
  await joinTable(dave, name);

  await alex.goto(`/setups/${id}`);
  await alex.getByLabel("Include players' private cards").check();
  await expect(alex.getByLabel('Zones').getByText("Holds each player's private cards")).toBeVisible();
  await expect(alex.getByLabel('Area 2 name')).toHaveValue('Private');
  await alex.getByRole('button', { name: 'Save', exact: true }).click();
  await alex.getByRole('button', { name: 'Use at my table' }).click();
  alex.once('dialog', (d) => d.accept());
  await alex.getByRole('dialog').getByRole('button', { name: 'Apply', exact: true }).click();
  await expect(alex.getByRole('dialog')).toHaveCount(0);
  await settle(alex);
  const tabs = alex
    .getByRole('navigation', { name: 'Areas' })
    .locator('.dk-tab[aria-pressed]:not(:text-is("Edit"))');
  await expect(tabs).toHaveText(['Main', 'Private']);
  await tabs.nth(1).click();
  const counts = () =>
    alex
      .getByTestId('pile-Private cards')
      .evaluateAll((els) => els.map((e) => e.querySelector('.dk-ct')?.textContent ?? '0').sort());
  await expect.poll(counts).toEqual(['1', '2']);

  // Kim joins later with a new deck: her pile fills with the starter card
  const { ctx: c3, page: kim } = await newPlayer(browser, 'Kim');
  await joinTable(kim, name);
  await expect.poll(counts).toEqual(['1', '1', '2']);
  // a guest on Alex's phone too
  await alex.getByRole('button', { name: 'Table settings' }).click();
  await alex.getByLabel('Name of a player on this phone').fill('Gus');
  await alex.getByRole('button', { name: 'Add player on this phone' }).click();
  await expect(alex.getByTestId('phone-guest-Gus')).toBeVisible();
  await alex.keyboard.press('Escape');
  await expect.poll(counts).toEqual(['1', '1', '1', '2']);

  // saved back as a setup: the switch is on, and no deck slot is anyone's private cards
  await alex.getByRole('button', { name: 'Table settings' }).click();
  await alex.getByRole('button', { name: 'Save table as setup…' }).click();
  await alex.locator('#setup-name').fill('Recorded private');
  await alex.getByRole('button', { name: 'Record and review' }).click();
  await expect(alex.getByLabel("Include players' private cards")).toBeChecked();
  const values = await alex
    .locator('input')
    .evaluateAll((els) => els.map((e) => (e as HTMLInputElement).value));
  expect(values.filter((v) => v.endsWith("'s cards"))).toEqual([]);
  await Promise.all([c1, c2, c3].map((c) => c.close()));
});

test('private-zone-any-layout: a setup whose private zone is a Spread saves; applied, each player’s private cards are spread out', async ({
  browser,
}) => {
  test.setTimeout(90_000);
  const { ctx: c1, page: alex } = await newPlayer(browser, 'Alex', PHONE);
  const { ctx: c2, page: dave } = await newPlayer(browser, 'Dave');
  const id = await setupWithDeck(alex, 'Spread private', 'builtin-standard-52');
  const name = `Spread private ${Date.now() % 100000}`;
  await createTable(alex, name);
  await dropPrivateCards(dave);
  for (const text of ['Yes', 'No']) await call(dave, 'POST', '/api/private-deck/cards', { custom: { text } });
  await joinTable(dave, name);

  await alex.goto(`/setups/${id}`);
  await alex.getByLabel("Include players' private cards").check();
  const row = alex.locator('li.zone-edit').filter({ hasText: "Holds each player's private cards" });
  const layout = row.getByLabel(/Zone \d+ layout/);
  await expect(layout).toBeEnabled();
  await expect(layout.locator('option[value="text"]')).toHaveCount(0);
  await layout.selectOption('spread');
  await alex.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(alex.getByText(/must be a per-seat/)).toHaveCount(0);
  await alex.getByRole('button', { name: 'Use at my table' }).click();
  alex.once('dialog', (d) => d.accept());
  await alex.getByRole('dialog').getByRole('button', { name: 'Apply', exact: true }).click();
  await expect(alex.getByRole('dialog')).toHaveCount(0);
  await settle(alex);
  await alex
    .getByRole('navigation', { name: 'Areas' })
    .locator('.dk-tab[aria-pressed]', { hasText: 'Private' })
    .click();
  const spreads = alex.getByTestId('row-Private cards');
  await expect(spreads).toHaveCount(2);
  await expect
    .poll(() => spreads.evaluateAll((els) => els.map((e) => e.querySelectorAll('[data-h]').length).sort()))
    .toEqual([1, 2]);
  await Promise.all([c1, c2].map((c) => c.close()));
});

test('deal-source-visible: zones and hands deal from the deck chosen for them; removing a slot sends them back to the first deck', async ({
  browser,
}) => {
  test.setTimeout(90_000);
  const { ctx, page: alex } = await newPlayer(browser, 'Alex', PHONE);
  const blanks = await privateDeck(alex, 'Blanks');
  const name = `Two decks ${Date.now() % 100000}`;
  const s = await call(alex, 'POST', '/api/setups', { name });
  await call(alex, 'POST', `/api/setups/${s.id}/save`, {
    content: {
      name,
      players: { min: 1, max: 4 },
      slots: [
        { id: 's1', label: 'Main', defaultDeckId: 'builtin-standard-52' },
        { id: 's2', label: 'Characters', defaultDeckId: blanks },
      ],
      homes: { s1: 'stock', s2: 'chars' },
      zones: [
        { key: 'stock', name: 'Stock', layout: 'pile' },
        { key: 'chars', name: 'Chars', layout: 'pile' },
        { key: 'table', name: 'Table', layout: 'spread', up: 1, slot: 's2' },
        { key: 'discard', name: 'Discard', layout: 'pile' },
      ],
      hands: { count: 5, slot: 's2' },
      counters: [],
    },
  });
  await createTable(alex, name);
  await alex.goto(`/setups/${s.id}`);
  await expect(alex.getByLabel('Zone 3 deck')).toHaveValue('s2');
  await expect(alex.getByLabel('Zone 4 deck')).toHaveCount(0);
  await expect(alex.getByLabel('Hand cards deck')).toHaveValue('s2');
  await alex.getByRole('button', { name: 'Use at my table' }).click();
  alex.once('dialog', (d) => d.accept());
  await alex.getByRole('dialog').getByRole('button', { name: 'Apply', exact: true }).click();
  await expect(alex.getByRole('dialog')).toHaveCount(0);
  await settle(alex);
  const hand = alex.getByTestId('row-hand').locator('[data-h]');
  await expect(hand).toHaveCount(5);
  await expect
    .poll(() => hand.evaluateAll((els) => els.map((e) => e.getAttribute('aria-label') ?? '')))
    .toEqual(Array(5).fill(expect.stringContaining('Blank')));
  await expect(alex.getByTestId('row-Table').locator('[data-h]')).toHaveAttribute('aria-label', /Blank/);
  await expect(alex.getByTestId('pile-Stock').locator('.dk-ct')).toHaveText('52');

  // removing Characters: the Table zone and hands deal from Main, and the setup saves
  await alex.goto(`/setups/${s.id}`);
  await alex.getByLabel('Remove deck slot 2').click();
  await expect(alex.getByTestId('zone-3-from')).toHaveText('Main');
  await expect(alex.getByTestId('zone-4-from')).toHaveCount(0);
  await expect(alex.getByLabel('Hand cards deck')).toHaveCount(0);
  await alex.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(alex.getByText(/missing deck slot/)).toHaveCount(0);
  await expect
    .poll(async () => (await call(alex, 'GET', `/api/setups/${s.id}`, undefined)).content.slots.length)
    .toBe(1);
  const content = (await call(alex, 'GET', `/api/setups/${s.id}`, undefined)).content;
  expect(JSON.stringify(content)).not.toContain('"s2"');
  await ctx.close();
});
