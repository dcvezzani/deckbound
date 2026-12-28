import { test, expect, type Page } from '@playwright/test';
import { newPlayer, createTable, joinTable, PHONE, closeAll } from './helpers';
import { dropPrivateCards, infoRing, line, makeDeck, settle, touchPath } from './table-helpers';

const hand = (p: Page) => p.getByTestId('row-hand').locator('[data-h]');
/** private-cards-per-player-pile: a player's copy of the per-player "Private cards" pile. */
const privatePile = (p: Page, who: string) =>
  p.getByRole('region', { name: `${who}'s Private cards`, exact: true }).getByTestId('pile-Private cards');
const center = async (p: Page, loc: ReturnType<Page['locator']>) => {
  // the element can be redrawn while it is measured: wait until it has a box
  let b = null;
  for (let i = 0; i < 20 && !b; i++) {
    await loc.waitFor();
    await loc.scrollIntoViewIfNeeded().catch(() => {});
    b = await loc.boundingBox();
    if (!b) await p.waitForTimeout(50);
  }
  return { x: b!.x + b!.width / 2, y: b!.y + b!.height / 2 };
};

/** selection-bar-pages: taps More… on the selection toolbar until the named action is on the bar (at most a lap). */
async function onBar(p: Page, name: string) {
  const bar = p.getByRole('toolbar', { name: 'Selection' });
  const btn = bar.getByRole('button', { name, exact: true });
  for (let i = 0; i < 8 && !(await btn.isVisible()); i++)
    await bar.getByRole('button', { name: 'More…' }).click();
  await expect(btn).toBeVisible();
  return btn;
}

/** Chooses an action on the selection toolbar, paging with More… to it if need be. */
async function more(p: Page, name: string) {
  await (await onBar(p, name)).click();
}

/** Every action the selection toolbar offers, collected over one lap of More… (ending back where it started). */
async function barLap(p: Page) {
  const bar = p.getByRole('toolbar', { name: 'Selection' });
  const names = new Set<string>();
  const more = bar.getByRole('button', { name: 'More…' });
  const pages = (await more.count())
    ? Number((await more.getAttribute('aria-label'))!.match(/of (\d+)/)![1])
    : 1;
  for (let i = 0; i < pages; i++) {
    for (const t of await bar.getByRole('button').allInnerTexts()) names.add(t.trim());
    if (pages > 1) await more.click();
  }
  for (const n of ['More…', 'Clear']) names.delete(n);
  return [...names];
}

async function deal(p: Page, n: number, opts: { justMe?: boolean; only?: string; pile?: string } = {}) {
  await p.getByTestId(`pile-${opts.pile ?? 'Standard 52'}`).click();
  await p.getByRole('button', { name: 'Deal…' }).click();
  await p.locator('#dk-deal').fill(String(n));
  if (opts.justMe) await p.getByRole('button', { name: 'Just me' }).click();
  if (opts.only) {
    for (const box of await p.getByRole('dialog').getByRole('checkbox').all())
      if (await box.isChecked()) await box.uncheck({ force: true });
    await p.getByRole('dialog').getByText(opts.only, { exact: true }).click();
  }
  await p.getByRole('dialog').getByRole('button', { name: 'Deal', exact: true }).click();
}

/** A slow sideways drag (about 0.4 px/ms): jogs through cards in full view without momentum. */
async function slowDrag(p: Page, from: { x: number; y: number }, dx: number, before?: () => Promise<void>) {
  await p.mouse.move(from.x, from.y);
  await p.mouse.down();
  const n = Math.ceil(Math.abs(dx) / 8);
  for (let i = 1; i <= n; i++) {
    await p.mouse.move(from.x + (dx * i) / n, from.y);
    await p.waitForTimeout(20);
  }
  if (before) await before();
  await p.waitForTimeout(150);
  await p.mouse.up();
}

/** A fast flick: the cards keep moving after release. */
async function flick(p: Page, from: { x: number; y: number }, dx: number) {
  await p.mouse.move(from.x, from.y);
  await p.mouse.down();
  await p.mouse.move(from.x + dx, from.y, { steps: 4 });
  await p.mouse.up();
}

/** Mouse drag: press a card, pull it up, travel to `to`, optionally hold there, release. */
async function drag(
  p: Page,
  card: ReturnType<Page['locator']>,
  to: { x: number; y: number },
  holdMs = 0,
  after?: () => Promise<void>,
) {
  const c = await center(p, card);
  await p.mouse.move(c.x, c.y);
  await p.mouse.down();
  await p.mouse.move(c.x, c.y - 60, { steps: 6 });
  await p.mouse.move(to.x, to.y, { steps: 10 });
  if (holdMs) await p.waitForTimeout(holdMs);
  if (after) await after();
  await p.mouse.up();
}

test('the drop lens starts at the default spot: the top of a pile (an earlier scrub is forgotten) and the end of a spread; the large card shows only on the lens row; no lens over an empty zone', async ({
  browser,
}) => {
  const { ctx, page: alex } = await newPlayer(browser, 'Alex');
  await createTable(alex, 'Lens start table', { deck: 'builtin-standard-52' });
  const deckPile = alex.getByTestId('pile-Standard 52');
  await deal(alex, 4, { justMe: true });
  await expect(hand(alex)).toHaveCount(4);
  // scrub the deck's fan to its middle, release, then tap outside it
  const top = await center(alex, deckPile.locator('[data-h]'));
  await alex.mouse.move(top.x, top.y);
  await alex.mouse.down();
  await alex.mouse.move(top.x + 40, top.y + 2, { steps: 6 });
  await alex.mouse.up();
  const fan = (await alex.getByTestId('fan-Standard 52').boundingBox())!;
  const fy = fan.y + fan.height - 40;
  await alex.mouse.move(fan.x + fan.width / 2 - 20, fy);
  await alex.mouse.down();
  await alex.mouse.move(fan.x + fan.width / 2, fy, { steps: 6 });
  await alex.mouse.up();
  await alex.getByRole('button', { name: 'Main', exact: true }).click();
  await expect(alex.locator('.dk-fan')).toHaveCount(0);

  // hold a hand card over the deck until the lens opens; a tiny wobble, then release: it goes on top
  const played = await hand(alex).first().getAttribute('aria-label');
  const at = await center(alex, deckPile);
  await drag(alex, hand(alex).first(), at, 700, async () => {
    await expect(alex.getByLabel('Choose where in Standard 52')).toBeVisible();
    await alex.mouse.move(at.x + 3, at.y + 2, { steps: 2 });
  });
  await expect(deckPile.locator('[data-h]')).toHaveAttribute('aria-label', played!);

  // a spread: the lens starts at its end
  const table = alex.getByRole('region', { name: 'Table' });
  // an empty spread opens no lens (there is only one spot); it stays highlighted and takes the card
  await drag(alex, hand(alex).first(), await center(alex, table), 900, async () => {
    await expect(table).toHaveClass(/hot/);
    await expect(alex.getByLabel('Choose where in Table')).toHaveCount(0);
  });
  await expect(alex.getByTestId('row-Table').locator('[data-h]')).toHaveCount(1);
  const last = await hand(alex).first().getAttribute('aria-label');
  const tat = await center(alex, table);
  await drag(alex, hand(alex).first(), tat, 700, async () => {
    await expect(alex.getByLabel('Choose where in Table')).toBeVisible();
    await alex.mouse.move(tat.x - 3, tat.y + 2, { steps: 2 });
  });
  await expect(alex.getByTestId('row-Table').locator('[data-h]')).toHaveCount(2);
  await expect(alex.getByTestId('row-Table').locator('[data-h]').last()).toHaveAttribute('aria-label', last!);

  // the large card shows only while the finger is on the lens row: off it (the lens stays open) and after the
  // lens closes, it is gone, so it never hides the zones the finger is heading for
  const lens = alex.getByLabel('Choose where in Table');
  const loupe = alex.getByTestId('loupe');
  const discard = await center(alex, alex.getByRole('region', { name: 'Discard' }));
  await drag(alex, hand(alex).first(), tat, 700, async () => {
    await expect(lens).toBeVisible();
    await expect(loupe).toBeVisible();
    const row = await center(alex, alex.locator('.dk-lens-row'));
    const rb = (await alex.locator('[data-t^="lens:"]').first().boundingBox())!;
    // just off the row (the lens stays open)
    const off = { x: row.x, y: rb.y - 20 };
    expect(
      await alex.evaluate(
        ([x, y]) => document.elementFromPoint(x, y)?.closest('[data-t]')?.getAttribute('data-t') ?? 'none',
        [off.x, off.y],
      ),
      'off the row',
    ).not.toMatch(/^lens:/);
    await alex.mouse.move(off.x, off.y, { steps: 3 });
    await expect(lens).toBeVisible();
    await expect(loupe).toHaveCount(0);
    await alex.mouse.move(row.x, row.y, { steps: 6 });
    await expect(loupe).toBeVisible();
    await alex.mouse.move(discard.x, discard.y, { steps: 6 });
    await expect(lens).toHaveCount(0);
    await expect(loupe).toHaveCount(0);
  });
  await ctx.close();
});

test('drag + hold opens a lens to choose the spot; Show reveals a hand to the viewer only and tells everyone', async ({
  browser,
}) => {
  const { ctx: c1, page: alex } = await newPlayer(browser, 'Alex');
  const { ctx: c2, page: sam } = await newPlayer(browser, 'Sam');
  const { ctx: c3, page: kim } = await newPlayer(browser, 'Kim');
  await createTable(alex, 'Lens table', { deck: 'builtin-standard-52' });
  await joinTable(sam, 'Lens table');
  await joinTable(kim, 'Lens table');
  await deal(alex, 3);
  await expect(hand(alex)).toHaveCount(3);

  // drop on Discard without holding: it goes on top, face up (played out of a hand)
  await drag(alex, hand(alex).first(), await center(alex, alex.getByRole('region', { name: 'Discard' })));
  await expect(alex.getByTestId('pile-Discard').locator('.dk-ct')).toHaveText('1');
  await expect(sam.getByTestId('pile-Discard').locator('[data-h]')).toHaveAttribute('aria-label', /of/);
  // hold over Discard: the lens opens with a marker; drop at the far left puts the card at the bottom
  const second = await hand(alex).first().getAttribute('aria-label');
  await drag(
    alex,
    hand(alex).first(),
    await center(alex, alex.getByRole('region', { name: 'Discard' })),
    700,
    async () => {
      await expect(alex.getByLabel('Choose where in Discard')).toBeVisible();
      // the card under the finger shows large, as when scrubbing to view
      await expect(alex.getByTestId('loupe')).toBeVisible();
      const row = (await alex.locator('.dk-lens-row').boundingBox())!;
      await alex.mouse.move(row.x + 4, row.y + 60, { steps: 4 });
    },
  );
  await expect(alex.getByTestId('pile-Discard').locator('.dk-ct')).toHaveText('2');
  await expect(alex.getByTestId('pile-Discard').locator('[data-h]')).not.toHaveAttribute(
    'aria-label',
    second!,
  );

  // Alex looks at Sam's side and shows Sam's hand: only Alex sees the faces; Sam and Kim are told
  await alex.getByTestId('seat-Sam').click();
  await expect(alex.getByTestId('row-other-hand').locator('[data-h]').first()).toHaveAttribute(
    'aria-label',
    'Face-down card',
  );
  await alex.getByRole('button', { name: 'Show', exact: true }).click();
  await expect(alex.getByTestId('row-other-hand').locator('[data-h]').first()).not.toHaveAttribute(
    'aria-label',
    'Face-down card',
  );
  await expect(sam.getByText('Alex is viewing your hand')).toBeVisible();
  await expect(kim.getByText("Alex is viewing Sam's hand")).toBeVisible();
  await kim.getByTestId('seat-Sam').click();
  await expect(kim.getByTestId('row-other-hand').locator('[data-h]').first()).toHaveAttribute(
    'aria-label',
    'Face-down card',
  );
  await alex.getByRole('button', { name: 'Close', exact: true }).click();
  await expect(sam.getByText('Alex is viewing your hand')).toHaveCount(0);

  // Show on a face-down pile works the same way
  await kim.getByTestId('pile-Standard 52').click();
  await kim.getByRole('dialog').getByRole('button', { name: 'Show', exact: true }).click();
  await expect(kim.getByText('only you can see these')).toBeVisible();
  await expect(alex.getByText('Kim is viewing Standard 52')).toBeVisible();
  await kim.getByRole('button', { name: 'Done', exact: true }).click();
  await expect(alex.getByText('Kim is viewing Standard 52')).toHaveCount(0);
  await Promise.all([c1.close(), c2.close(), c3.close()]);
});

test('areas: one editor at a time with loud announcements; a dragged card reaches another area through the Map tab and through an area tab', async ({
  browser,
}) => {
  const { ctx: c1, page: alex } = await newPlayer(browser, 'Alex');
  const { ctx: c2, page: sam } = await newPlayer(browser, 'Sam');
  await createTable(alex, 'Area table', { deck: 'builtin-standard-52' });
  await joinTable(sam, 'Area table');

  await alex.getByRole('button', { name: 'Map', exact: true }).click();
  await alex.getByRole('button', { name: '+ New area' }).click();
  await alex.locator('#dk-an').fill('Characters');
  await alex.getByRole('button', { name: 'Add area' }).click();
  await expect(alex.getByText("You're editing Characters")).toBeVisible();
  await alex.getByRole('button', { name: '+ Add zone' }).click();
  await alex.locator('#dk-zn').fill('Heroes');
  await alex.getByRole('button', { name: 'Add', exact: true }).click();
  await expect(alex.getByTestId('zone-added')).toContainText('Added');
  await alex.getByRole('dialog').getByRole('button', { name: 'Done', exact: true }).click();
  await expect(sam.getByText('Alex added Heroes to Characters')).toBeVisible();

  // Sam cannot edit Characters while Alex is
  await sam.getByRole('button', { name: /Characters/ }).click();
  await sam.getByRole('button', { name: 'Edit', exact: true }).click();
  await expect(sam.getByText('Alex is editing Characters').first()).toBeVisible();
  await alex.getByRole('button', { name: 'Done', exact: true }).first().click();
  await expect(sam.getByText('Alex finished editing Characters')).toBeVisible();

  // a counter zone shown in two areas is the same counters
  await sam.getByRole('button', { name: 'Edit', exact: true }).click();
  await sam.getByRole('button', { name: '+ Add zone' }).click();
  await sam.locator('#dk-zn').fill('Scores');
  await sam.locator('#dk-zl').selectOption('counters');
  await sam.getByRole('button', { name: 'Add', exact: true }).click();
  await expect(sam.getByTestId('zone-added')).toContainText('Added');
  await sam.getByRole('dialog').getByRole('button', { name: 'Done', exact: true }).click();
  await sam.getByRole('button', { name: 'Main', exact: true }).click();
  await sam.getByRole('button', { name: 'Edit', exact: true }).click();
  await sam.getByRole('button', { name: '+ Show zones from other areas' }).click();
  await sam.getByRole('dialog').locator('label', { hasText: 'Scores' }).click();
  await sam.getByRole('button', { name: 'Show 1 zone here' }).click();
  await sam.getByRole('button', { name: 'Done', exact: true }).first().click();
  await sam.getByLabel('New counter in Scores').fill('Round');
  await sam.getByRole('button', { name: 'Add', exact: true }).click();
  await sam.getByLabel('Increase Round').click();
  await alex.getByRole('button', { name: /^Characters/ }).click();
  await expect(alex.getByTestId('counter-Round')).toHaveText('1');

  // drag from Main: hold over the Map tab, hold over Characters in the map, drop on Heroes
  await alex.getByRole('button', { name: 'Main', exact: true }).click();
  await deal(alex, 2);
  await expect(hand(alex)).toHaveCount(2);
  const toward = async (loc: ReturnType<Page['locator']>) =>
    alex.mouse.move(...(Object.values(await center(alex, loc)) as [number, number]), { steps: 6 });
  const lift = async () => {
    const c = await center(alex, hand(alex).first());
    await alex.mouse.move(c.x, c.y);
    await alex.mouse.down();
    await alex.mouse.move(c.x, c.y - 60, { steps: 6 });
  };
  await lift();
  // no Area map corners over the header while the tabs show
  await expect(alex.locator('.dk-corner')).toHaveCount(0);
  const tabs = alex.getByRole('navigation', { name: 'Areas' });
  await toward(tabs.getByRole('button', { name: 'Map', exact: true }));
  await expect(tabs.getByRole('button', { name: 'Map', exact: true })).toHaveClass(/hot/);
  await expect(alex.getByRole('dialog', { name: 'Area map' })).toBeVisible();
  await toward(
    alex.getByRole('dialog', { name: 'Area map' }).locator('[data-t^="area:"]', { hasText: 'Characters' }),
  );
  await expect(alex.getByRole('region', { name: 'Heroes' })).toBeVisible();
  await toward(alex.getByRole('region', { name: 'Heroes' }));
  await alex.mouse.up();
  await expect(alex.getByTestId('row-Heroes').locator('[data-h]')).toHaveCount(1);
  await expect(hand(alex)).toHaveCount(1);

  // from Main again, through the Characters tab
  await alex.getByRole('button', { name: 'Main', exact: true }).click();
  await lift();
  await toward(tabs.getByRole('button', { name: /^Characters/ }));
  await expect(alex.getByRole('region', { name: 'Heroes' })).toBeVisible();
  await expect(alex.getByRole('dialog', { name: 'Area map' })).toHaveCount(0);
  await toward(alex.getByRole('region', { name: 'Heroes' }));
  await alex.mouse.up();
  await expect(alex.getByTestId('row-Heroes').locator('[data-h]')).toHaveCount(2);
  await expect(tabs.getByRole('button', { name: /^Characters/ })).toHaveAttribute('aria-pressed', 'true');
  await Promise.all([c1.close(), c2.close()]);
});

test('turns: Next passes the turn; holding a chip makes it that player’s turn after a confirmation (touch)', async ({
  browser,
}) => {
  const { ctx: c1, page: alex } = await newPlayer(browser, 'Alex', PHONE);
  const { ctx: c2, page: sam } = await newPlayer(browser, 'Sam', PHONE);
  await createTable(alex, 'Turn table', { deck: 'builtin-standard-52' });
  await joinTable(sam, 'Turn table');
  await sam.getByTestId('mode-chip').click();
  await sam.getByRole('button', { name: 'Switch' }).click();
  await expect(alex.getByTestId('turn-bar')).toHaveText(/your turn/);
  await alex.getByRole('button', { name: 'Next' }).click();
  await expect(sam.getByTestId('turn-bar')).toHaveText(/your turn/);
  await expect(alex.getByTestId('turn-bar')).toHaveText(/^Sam.*turn/);
  // Alex holds his own chip to take the turn back
  await settle(alex);
  const chip = await center(alex, alex.getByTestId('seat-Alex'));
  await touchPath(alex, [chip], { holdMs: 750 });
  // the player menu opens; making it my turn still asks first
  await expect(alex.getByRole('dialog', { name: "Alex's menu" })).toBeVisible();
  await alex.getByRole('button', { name: 'Make it my turn' }).click();
  await expect(alex.getByRole('dialog', { name: 'Make it your turn?' })).toBeVisible();
  await alex.getByRole('button', { name: 'Make it their turn' }).click();
  await expect(sam.getByTestId('turn-bar')).toHaveText(/^Alex.*turn/);
  await expect(sam.getByText('Alex gave the turn to Alex')).toBeVisible();
  // a touch drag from the hand onto Sam's chip gives Sam the card
  await deal(alex, 1);
  await expect(hand(alex)).toHaveCount(1);
  await settle(alex);
  const from = await center(alex, hand(alex).first());
  const up = { x: from.x, y: from.y - 60 };
  await touchPath(alex, [
    ...line(from, up, 6),
    ...line(up, await center(alex, alex.getByTestId('seat-Sam')), 10),
  ]);
  await expect(hand(alex)).toHaveCount(0);
  await expect(hand(sam)).toHaveCount(2);
  await Promise.all([c1.close(), c2.close()]);
});

test('take without asking: a card back dragged out of another hand moves at once; the owner is told; nobody else learns the card', async ({
  browser,
}) => {
  const { ctx: c1, page: alex } = await newPlayer(browser, 'Alex');
  const { ctx: c2, page: sam } = await newPlayer(browser, 'Sam');
  const { ctx: c3, page: kim } = await newPlayer(browser, 'Kim');
  await createTable(alex, 'Take table', { deck: 'builtin-standard-52' });
  await joinTable(sam, 'Take table');
  await joinTable(kim, 'Take table');
  await deal(alex, 2);
  await expect(hand(sam)).toHaveCount(2);

  await alex.getByTestId('seat-Sam').click();
  const backs = alex.getByTestId('row-other-hand').locator('[data-h]');
  await expect(backs).toHaveCount(2);
  // a card in another hand can be selected, but not flipped where it lies
  await backs.first().click();
  await expect(alex.getByTestId('selection-count')).toHaveText('1 selected');
  await expect(
    alex.getByRole('toolbar', { name: 'Selection' }).getByRole('button', { name: 'Flip' }),
  ).toHaveCount(0);
  await alex.getByRole('button', { name: 'Clear' }).click();
  // drag it into my own hand: no prompt, it just moves
  await drag(alex, backs.first(), await center(alex, alex.getByRole('region', { name: 'Your hand' })));
  await expect(hand(alex)).toHaveCount(3);
  await expect(hand(sam)).toHaveCount(1);
  await expect(sam.getByText(/^Alex took .+ from your hand$/)).toBeVisible();
  await kim.getByRole('button', { name: 'Log', exact: true }).click();
  await expect(
    kim.getByRole('region', { name: 'log panel' }).getByText("Alex took 1 card from Sam's hand"),
  ).toBeVisible();
  await Promise.all([c1.close(), c2.close(), c3.close()]);
});

test('full view: press and hold opens it; Card and Details modes, remembered; swipe through the zone; right-click, Info and Top card info; hidden cards reveal nothing', async ({
  browser,
}) => {
  const { ctx: c1, page: alex } = await newPlayer(browser, 'Alex');
  const { ctx: c2, page: sam } = await newPlayer(browser, 'Sam');
  await createTable(alex, 'Info table', { deck: 'builtin-standard-52' });
  await joinTable(sam, 'Info table');
  await deal(alex, 3);
  await expect(hand(alex)).toHaveCount(3);
  const fv = alex.getByRole('dialog', { name: 'Card full view' });

  // press and hold a hand card: full view opens on the whole card, and the card stays unselected
  const first = hand(alex).first();
  const name = (await first.getAttribute('aria-label'))!;
  const c = await center(alex, first);
  await alex.mouse.move(c.x, c.y);
  await alex.mouse.down();
  await alex.waitForTimeout(700);
  await alex.mouse.up();
  await expect(fv).toBeVisible();
  await expect(alex.getByTestId('card-full')).toBeVisible();
  await expect(fv).toContainText('1 of 3');
  // details: a thumbnail with the name, copy and place
  await fv.getByRole('button', { name: 'Details', exact: true }).click();
  await expect(fv.getByRole('heading', { name })).toBeVisible();
  await expect(alex.getByTestId('copy-of')).toHaveText('Copy 1 of 1');
  await expect(alex.getByTestId('card-info')).toContainText('In your hand');
  // swipe left: the next card of the hand, still in details
  const box = (await fv.boundingBox())!;
  await slowDrag(alex, { x: box.x + box.width * 0.7, y: box.y + box.height / 2 }, -60);
  await expect(fv).toContainText('2 of 3');
  await expect(fv.getByRole('heading', { name })).toHaveCount(0);
  await fv.getByRole('button', { name: 'Close full view' }).click();
  await expect(alex.getByTestId('selection-count')).toHaveCount(0);

  // the mode is remembered: Info from the toolbar opens in details
  await hand(alex).last().click();
  await alex.getByRole('toolbar', { name: 'Selection' }).getByRole('button', { name: 'Info' }).click();
  await expect(alex.getByTestId('card-info')).toBeVisible();
  await fv.getByRole('button', { name: 'Close full view' }).click();

  // a card back in another player's hand: only its place
  await alex.getByTestId('seat-Sam').click();
  await alex.getByTestId('row-other-hand').locator('[data-h]').first().click({ button: 'right' });
  await expect(alex.getByTestId('hidden-info')).toHaveText("In Sam's hand");
  await expect(alex.getByTestId('copy-of')).toHaveCount(0);
  await fv.getByRole('button', { name: 'Close full view' }).click();

  // Top card info on the face-down deck pile reveals nothing either
  await alex.getByTestId('pile-Standard 52').click();
  await alex.getByRole('button', { name: 'Top card info' }).click();
  await expect(alex.getByTestId('hidden-info')).toHaveText('Standard 52, card 1 of 46');
  await Promise.all([c1.close(), c2.close()]);
});

test('full view: drag to jog through cards, flick for momentum, a touch stops it; tap the sides in Card mode only', async ({
  browser,
}) => {
  const { ctx, page: alex } = await newPlayer(browser, 'Alex');
  await createTable(alex, 'Jog table', { deck: 'builtin-standard-52' });
  await deal(alex, 20, { justMe: true });
  await expect(hand(alex)).toHaveCount(20);
  const fv = alex.getByRole('dialog', { name: 'Card full view' });
  const count = fv.locator('.dk-fv-count');
  const c = await center(alex, hand(alex).first());
  await alex.mouse.move(c.x, c.y);
  await alex.mouse.down();
  await alex.waitForTimeout(700);
  await alex.mouse.up();
  await expect(count).toHaveText('1 of 20');
  const box = (await fv.boundingBox())!;
  const mid = { x: box.x + box.width * 0.75, y: box.y + box.height / 2 };

  // a slow drag of 160 px moves four cards before the finger lifts, and none after
  await slowDrag(alex, mid, -160, async () => {
    await expect(count).toHaveText('5 of 20');
  });
  await alex.waitForTimeout(400);
  await expect(count).toHaveText('5 of 20');
  // dragging back undoes steps
  await slowDrag(alex, { x: box.x + box.width * 0.3, y: mid.y }, 80);
  await expect(count).toHaveText('3 of 20');

  // tap the right third, the left third, the middle
  await alex.mouse.click(box.x + box.width * 0.85, mid.y);
  await expect(count).toHaveText('4 of 20');
  await alex.mouse.click(box.x + box.width * 0.15, mid.y);
  await expect(count).toHaveText('3 of 20');
  await alex.mouse.click(box.x + box.width * 0.5, mid.y);
  await alex.waitForTimeout(200);
  await expect(count).toHaveText('3 of 20');

  // a fast flick keeps going after release, then stops
  await flick(alex, mid, -150);
  await expect
    .poll(async () => parseInt((await count.textContent())!), { timeout: 3000 })
    .toBeGreaterThanOrEqual(9);
  let settled = '';
  await expect
    .poll(
      async () => {
        const t = (await count.textContent())!;
        const same = t === settled;
        settled = t;
        return same;
      },
      { intervals: [500, 500, 500, 500] },
    )
    .toBe(true);
  // a touch stops the momentum and is not a tap (a tap on the right third would step forward)
  const before = parseInt(settled);
  await flick(alex, { x: box.x + box.width * 0.3, y: mid.y }, 150);
  await alex.waitForTimeout(120);
  await alex.mouse.click(box.x + box.width * 0.85, mid.y);
  const stopped = (await count.textContent())!;
  expect(parseInt(stopped)).toBeLessThan(before);
  await alex.waitForTimeout(800);
  await expect(count).toHaveText(stopped);

  // Details mode has no tap zones
  await fv.getByRole('button', { name: 'Details', exact: true }).click();
  await alex.mouse.click(box.x + box.width * 0.85, mid.y);
  await alex.waitForTimeout(200);
  await expect(count).toHaveText(stopped);
  await fv.getByRole('button', { name: 'Card', exact: true }).click();

  // the hand row follows full view: it rests magnified on the card shown, and no table card shows through full view
  const shown = (await fv.locator('.dk-fv-caption').textContent())!;
  const focusCard = alex.getByTestId('row-hand').locator('.dk-slot.focus [data-h]');
  await expect(focusCard).toHaveAttribute('aria-label', shown);
  const covered = await alex
    .getByTestId('row-hand')
    .locator('.dk-slot > .card')
    .evaluateAll((els) =>
      els
        .filter((e) => (e as HTMLElement).style.scale)
        .every((e) => {
          const r = e.getBoundingClientRect();
          return !!document
            .elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)
            ?.closest('.dk-fullview');
        }),
    );
  expect(covered).toBe(true);
  await fv.getByRole('button', { name: 'Close full view' }).click();
  await expect(focusCard).toHaveAttribute('aria-label', shown);
  expect(
    await alex
      .getByTestId('row-hand')
      .locator('.dk-slot.focus > .card')
      .evaluate((e) => (e as HTMLElement).style.scale),
  ).not.toBe('');
  await ctx.close();
});

/** A slow vertical drag (about 0.4 px/ms): a swipe up or down without a flick. */
async function slowDragY(p: Page, from: { x: number; y: number }, dy: number, before?: () => Promise<void>) {
  await p.mouse.move(from.x, from.y);
  await p.mouse.down();
  const n = Math.ceil(Math.abs(dy) / 8);
  for (let i = 1; i <= n; i++) {
    await p.mouse.move(from.x, from.y + (dy * i) / n);
    await p.waitForTimeout(20);
  }
  if (before) await before();
  await p.waitForTimeout(150);
  await p.mouse.up();
}

test('full-view-swipes: swipe up switches Card and Details, swipe down closes, a short one springs back; keys; long details scroll first', async ({
  browser,
}) => {
  const { ctx, page: alex } = await newPlayer(browser, 'Alex');
  await createTable(alex, 'Swipe table', { deck: 'builtin-standard-52' });
  await deal(alex, 5, { justMe: true });
  await expect(hand(alex)).toHaveCount(5);
  const fv = alex.getByRole('dialog', { name: 'Card full view' });
  const open = async () => {
    const c = await center(alex, hand(alex).nth(1));
    await alex.mouse.move(c.x, c.y);
    await alex.mouse.down();
    await alex.waitForTimeout(700);
    await alex.mouse.up();
    await expect(fv.locator('.dk-fv-count')).toHaveText('2 of 5');
  };
  await open();
  const box = (await fv.boundingBox())!;
  const mid = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  const pressed = (name: string) => fv.getByRole('button', { name, exact: true });
  // swipe up: Details; up again stays there; down: back to Card
  await slowDragY(alex, mid, -100);
  await expect(pressed('Details')).toHaveAttribute('aria-pressed', 'true');
  await expect(fv.getByTestId('card-info')).toBeVisible();
  await slowDragY(alex, { x: mid.x, y: box.y + box.height * 0.8 }, -100);
  await expect(pressed('Details')).toHaveAttribute('aria-pressed', 'true');
  await slowDragY(alex, { x: mid.x, y: box.y + box.height * 0.3 }, 100);
  await expect(fv).toBeVisible();
  await expect(pressed('Card')).toHaveAttribute('aria-pressed', 'true');
  await expect(fv.getByTestId('card-full')).toBeVisible();
  // a swipe up does not step or select
  await expect(fv.locator('.dk-fv-count')).toHaveText('2 of 5');
  // a short swipe down follows the finger, then springs back
  await slowDragY(alex, { x: mid.x, y: box.y + box.height * 0.3 }, 30, async () => {
    expect(await fv.locator('.dk-fv-card').evaluate((e) => (e as HTMLElement).style.transform)).toMatch(
      /translateY\(\d/,
    );
  });
  await expect(fv).toBeVisible();
  await expect
    .poll(() => fv.locator('.dk-fv-card').evaluate((e) => (e as HTMLElement).style.transform))
    .toBe('');
  // in Card, a full swipe down closes
  await slowDragY(alex, { x: mid.x, y: box.y + box.height * 0.3 }, 120);
  await expect(fv).toHaveCount(0);

  // keys: right steps, up shows Details, down goes back to Card, down again closes
  await open();
  await alex.keyboard.press('ArrowRight');
  await expect(fv.locator('.dk-fv-count')).toHaveText('3 of 5');
  await alex.keyboard.press('ArrowUp');
  await expect(pressed('Details')).toHaveAttribute('aria-pressed', 'true');
  await alex.keyboard.press('ArrowDown');
  await expect(pressed('Card')).toHaveAttribute('aria-pressed', 'true');
  await alex.keyboard.press('ArrowDown');
  await expect(fv).toHaveCount(0);

  // long details scroll before a swipe takes over (a short screen makes them overflow)
  await alex.setViewportSize({ width: 360, height: 340 });
  await open();
  await alex.keyboard.press('ArrowUp');
  const text = fv.getByTestId('card-info');
  await expect(text).toHaveClass(/scrolls/);
  const tb = (await text.boundingBox())!;
  const tmid = { x: tb.x + tb.width / 2, y: tb.y + tb.height / 2 };
  const top = () => text.evaluate((e) => e.scrollTop);
  // at the top, dragging up scrolls the text down and stays in Details
  await slowDragY(alex, { x: tmid.x, y: tb.y + tb.height - 4 }, -40);
  expect(await top()).toBeGreaterThan(10);
  await expect(pressed('Details')).toHaveAttribute('aria-pressed', 'true');
  // dragging down part way scrolls back toward the top and stays open
  await slowDragY(alex, { x: tmid.x, y: tb.y + 4 }, 16);
  await expect(fv).toBeVisible();
  // back at the top, a swipe down returns to Card, and another closes
  await text.evaluate((e) => (e.scrollTop = 0));
  await slowDragY(alex, { x: tmid.x, y: tb.y + 4 }, 80);
  await expect(pressed('Card')).toHaveAttribute('aria-pressed', 'true');
  await slowDragY(alex, { x: tmid.x, y: tb.y + 4 }, 80);
  await expect(fv).toHaveCount(0);
  await ctx.close();
});

test('full-view-swipes on a phone: a touch swipe up shows Details, down goes back to Card, down again closes', async ({
  browser,
}) => {
  const { ctx, page: alex } = await newPlayer(browser, 'Alex', PHONE);
  await createTable(alex, 'Touch swipes', { deck: 'builtin-standard-52' });
  await deal(alex, 5, { justMe: true });
  await expect(hand(alex)).toHaveCount(5);
  const fv = alex.getByRole('dialog', { name: 'Card full view' });
  const c = await center(alex, hand(alex).nth(1));
  await touchPath(alex, [c], { holdMs: 750 });
  await expect(fv).toBeVisible();
  const box = (await fv.boundingBox())!;
  const x = box.x + box.width / 2;
  await touchPath(alex, line({ x, y: box.y + box.height * 0.7 }, { x, y: box.y + box.height * 0.4 }, 12));
  await expect(fv.getByRole('button', { name: 'Details', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await touchPath(alex, line({ x, y: box.y + box.height * 0.3 }, { x, y: box.y + box.height * 0.6 }, 12));
  await expect(fv.getByRole('button', { name: 'Card', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await touchPath(alex, line({ x, y: box.y + box.height * 0.3 }, { x, y: box.y + box.height * 0.6 }, 12));
  await expect(fv).toHaveCount(0);
  await ctx.close();
});

test('full view selects: Select button and a middle tap toggle; navigation leaves the selection; Details mode; the table selection carries over', async ({
  browser,
}) => {
  const { ctx, page: alex } = await newPlayer(browser, 'Alex');
  await createTable(alex, 'Pick table', { deck: 'builtin-standard-52' });
  await deal(alex, 7, { justMe: true });
  await expect(hand(alex)).toHaveCount(7);
  // one card on the Table spread, for later
  await drag(alex, hand(alex).last(), await center(alex, alex.getByRole('region', { name: 'Table' })));
  await expect(hand(alex)).toHaveCount(6);
  const fv = alex.getByRole('dialog', { name: 'Card full view' });
  const count = fv.locator('.dk-fv-count');
  const picked = fv.getByTestId('fv-selected');
  const select = fv.locator('.dk-fv-select');
  const hold = async (card: ReturnType<Page['locator']>) => {
    const c = await center(alex, card);
    await alex.mouse.move(c.x, c.y);
    await alex.mouse.down();
    await alex.waitForTimeout(700);
    await alex.mouse.up();
  };
  await hold(hand(alex).first());
  await expect(count).toHaveText('1 of 6');

  // Select, next twice, Select
  await expect(select).toHaveText('Select');
  await select.click();
  await expect(select).toHaveText('Selected ✓');
  await expect(select).toHaveAttribute('aria-pressed', 'true');
  await expect(fv.locator('.dk-fv-picked')).toHaveCount(1);
  await fv.getByRole('button', { name: 'Next card' }).click();
  await fv.getByRole('button', { name: 'Next card' }).click();
  await expect(count).toHaveText('3 of 6');
  await expect(select).toHaveText('Select');
  await select.click();
  await expect(picked).toHaveText('2 selected');

  // a tap in the middle toggles the card shown
  await fv.getByRole('button', { name: 'Next card' }).click();
  const box = (await fv.boundingBox())!;
  const mid = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  await alex.mouse.click(mid.x, mid.y);
  await expect(picked).toHaveText('3 selected');
  await alex.mouse.click(mid.x, mid.y);
  await expect(picked).toHaveText('2 selected');
  await expect(count).toHaveText('4 of 6');

  // navigation never changes the selection
  await slowDrag(alex, { x: box.x + box.width * 0.7, y: mid.y }, 80);
  await expect(count).toHaveText('2 of 6');
  await alex.mouse.click(box.x + box.width * 0.85, mid.y);
  await alex.mouse.click(box.x + box.width * 0.15, mid.y);
  await flick(alex, { x: box.x + box.width * 0.7, y: mid.y }, -150);
  await alex.waitForTimeout(1500);
  await expect(picked).toHaveText('2 selected');

  // Details mode: the button selects, a tap on the text does not
  await fv.getByRole('button', { name: 'Details', exact: true }).click();
  await fv.getByRole('button', { name: 'Previous card' }).click();
  const before = await select.textContent();
  await select.click();
  await expect(select).not.toHaveText(before!);
  const after = (await picked.textContent())!;
  await alex.getByTestId('card-info').click({ position: { x: 20, y: 120 } });
  await alex.waitForTimeout(200);
  await expect(picked).toHaveText(after);
  await fv.getByRole('button', { name: 'Card', exact: true }).click();

  // closing shows the selection toolbar with the same cards
  const n = parseInt(after);
  await fv.getByRole('button', { name: 'Close full view' }).click();
  await expect(alex.getByTestId('selection-count')).toHaveText(`${n} selected`);
  await expect(alex.getByTestId('row-hand').locator('.dk-sel')).toHaveCount(n);

  // selecting in another zone adds to the selection
  await hold(alex.getByTestId('row-Table').locator('[data-h]').first());
  await expect(count).toHaveText('1 of 1');
  await select.click();
  await expect(picked).toHaveText(`${n + 1} selected`);
  await fv.getByRole('button', { name: 'Close full view' }).click();
  await expect(alex.getByTestId('selection-count')).toHaveText(`${n + 1} selected in 2 zones`);
  await expect(alex.getByTestId('row-hand').locator('.dk-sel')).toHaveCount(n);
  await expect(alex.getByTestId('row-Table').locator('.dk-sel')).toHaveCount(1);
  await ctx.close();
});

test('columns rest on the last card scrubbed and follow full view, like rows', async ({ browser }) => {
  const { ctx, page: alex } = await newPlayer(browser, 'Alex');
  await createTable(alex, 'Column rest table', { deck: 'builtin-standard-52' });
  await alex.getByRole('button', { name: 'Edit', exact: true }).click();
  await alex.getByRole('button', { name: '+ Add zone' }).click();
  await alex.locator('#dk-zn').fill('P1');
  await alex.locator('#dk-zl').selectOption('column');
  await alex.getByRole('button', { name: 'Add', exact: true }).click();
  await expect(alex.getByTestId('zone-added')).toContainText('Added');
  await alex.getByRole('dialog').getByRole('button', { name: 'Done', exact: true }).click();
  for (let i = 0; i < 3; i++) await alex.getByRole('button', { name: 'Move P1 earlier' }).click();
  await alex.getByRole('button', { name: 'Done', exact: true }).first().click();
  await deal(alex, 5, { justMe: true });
  await expect(hand(alex)).toHaveCount(5);
  for (let i = 0; i < 5; i++) {
    const b = (await alex.getByRole('region', { name: 'P1' }).boundingBox())!;
    await drag(alex, hand(alex).first(), { x: b.x + b.width / 2, y: b.y + 40 });
  }
  const col = alex.getByTestId('row-P1');
  await expect(col.locator('[data-h]')).toHaveCount(5);
  await alex.getByRole('region', { name: 'P1' }).scrollIntoViewIfNeeded();
  const scales = () =>
    col.locator('.dk-cslot > .card').evaluateAll((els) => els.map((e) => (e as HTMLElement).style.scale));

  // scrub down the column and lift: it stays exactly as it was just before
  const c0 = (await col.locator('[data-h]').nth(0).boundingBox())!;
  const c3 = (await col.locator('[data-h]').nth(3).boundingBox())!;
  await alex.mouse.move(c0.x + 12, c0.y + 8);
  await alex.mouse.down();
  await alex.mouse.move(c0.x + 12, c3.y + 8, { steps: 8 });
  await alex.waitForTimeout(150);
  const held = await scales();
  expect(held.some((x) => x !== '')).toBe(true);
  await alex.mouse.up();
  await expect(col.locator('.dk-cslot.focus')).toHaveCount(1);
  await alex.waitForTimeout(200);
  expect(await scales()).toEqual(held);
  // selecting a card in the resting column keeps it magnified
  await col.locator('.dk-cslot.focus [data-h]').click();
  await expect(alex.getByTestId('selection-count')).toHaveText('1 selected');
  expect((await scales()).some((x) => x !== '')).toBe(true);
  await alex.getByRole('button', { name: 'Clear' }).click();

  // full view on the second card: step twice, close; the column rests on the card shown
  const fv = alex.getByRole('dialog', { name: 'Card full view' });
  const c1 = (await col.locator('[data-h]').nth(1).boundingBox())!;
  await alex.mouse.move(c1.x + 12, c1.y + 6);
  await alex.mouse.down();
  await alex.waitForTimeout(700);
  await alex.mouse.up();
  await expect(fv.locator('.dk-fv-count')).toHaveText('2 of 5');
  // full-view-swipes: a column moves sideways like every zone: the right third steps forward, the left third back
  const box = (await fv.boundingBox())!;
  await alex.mouse.click(box.x + box.width * 0.85, box.y + box.height / 2);
  await expect(fv.locator('.dk-fv-count')).toHaveText('3 of 5');
  await alex.mouse.click(box.x + box.width * 0.15, box.y + box.height / 2);
  await expect(fv.locator('.dk-fv-count')).toHaveText('2 of 5');
  // a slow drag left moves through the column's later cards
  await slowDrag(alex, { x: box.x + box.width * 0.75, y: box.y + box.height / 2 }, -80);
  await expect(fv.locator('.dk-fv-count')).toHaveText('4 of 5');
  await expect(fv.getByRole('button', { name: 'Next card' })).toHaveText('›');
  const shown = (await fv.locator('.dk-fv-caption').textContent())!;
  await fv.getByRole('button', { name: 'Close full view' }).click();
  await expect(col.locator('.dk-cslot.focus [data-h]')).toHaveAttribute('aria-label', shown);
  expect(
    await col.locator('.dk-cslot.focus > .card').evaluate((e) => (e as HTMLElement).style.scale),
  ).not.toBe('');

  // a press outside the column clears it
  await alex.getByRole('region', { name: 'Your hand' }).click({ position: { x: 5, y: 5 } });
  await expect(col.locator('.dk-cslot.focus')).toHaveCount(0);
  expect((await scales()).every((x) => x === '')).toBe(true);
  await ctx.close();
});

test('piles fan out to look through, select, flip and move; Select all moves a whole pile; columns scrub and move runs', async ({
  browser,
}) => {
  const { ctx, page: alex } = await newPlayer(browser, 'Alex');
  await createTable(alex, 'Pile table', { deck: 'builtin-standard-52' });
  const deckPile = alex.getByTestId('pile-Standard 52');
  // build a 4-card face-up Discard pile and a 4-card column P1
  await alex.getByRole('button', { name: 'Edit', exact: true }).click();
  await alex.getByRole('button', { name: '+ Add zone' }).click();
  await alex.locator('#dk-zn').fill('P1');
  await alex.locator('#dk-zl').selectOption('column');
  await alex.getByRole('button', { name: 'Add', exact: true }).click();
  await expect(alex.getByTestId('zone-added')).toContainText('Added');
  await alex.getByRole('dialog').getByRole('button', { name: 'Done', exact: true }).click();
  // keep P1 at the top of the area so drags from the hand never cross the bottom scroll strip to reach it
  for (let i = 0; i < 3; i++) await alex.getByRole('button', { name: 'Move P1 earlier' }).click();
  await alex.getByRole('button', { name: 'Done', exact: true }).first().click();
  await deal(alex, 8);
  await expect(hand(alex)).toHaveCount(8);
  for (let i = 0; i < 4; i++)
    await drag(alex, hand(alex).first(), await center(alex, alex.getByRole('region', { name: 'Discard' })));
  for (let i = 0; i < 4; i++) {
    // aim high in P1 (below the top scroll strip): its lower part can sit in the bottom one
    const b = (await alex.getByRole('region', { name: 'P1' }).boundingBox())!;
    await drag(alex, hand(alex).first(), { x: b.x + b.width / 2, y: b.y + 40 });
  }
  await expect(alex.getByTestId('pile-Discard').locator('.dk-ct')).toHaveText('4');
  await expect(alex.getByTestId('row-P1').locator('[data-h]')).toHaveCount(4);

  // slide along the pile: it fans out bottom to top, floating over the zones around it, and stays open after lifting
  const top = await center(alex, alex.getByTestId('pile-Discard').locator('[data-h]'));
  const tableBefore = await alex.getByRole('region', { name: 'Table' }).boundingBox();
  await alex.mouse.move(top.x, top.y);
  await alex.mouse.down();
  await alex.mouse.move(top.x + 40, top.y + 2, { steps: 6 });
  await alex.mouse.up();
  const fan = alex.getByTestId('fan-Discard').locator('[data-h]');
  await expect(fan).toHaveCount(4);
  // no zone moved: the fan floats
  expect(await alex.getByRole('region', { name: 'Table' }).boundingBox()).toEqual(tableBefore);
  await expect(alex.getByTestId('pile-Discard')).toBeVisible();
  // flip the third card from the top (second from the left) from the fan
  const third = fan.nth(1);
  await expect(third).not.toHaveAttribute('aria-label', 'Face-down card');
  await third.click();
  await more(alex, 'Flip');
  // it turns face down in place; the other cards stay face up
  await expect(fan.nth(1)).toHaveAttribute('aria-label', 'Face-down card');
  await expect(fan.nth(0)).not.toHaveAttribute('aria-label', 'Face-down card');
  await expect(fan.nth(2)).not.toHaveAttribute('aria-label', 'Face-down card');
  // a press elsewhere folds it back
  await alex.getByRole('region', { name: 'Table' }).click({ position: { x: 5, y: 5 } });
  await expect(alex.getByTestId('fan-Discard')).toHaveCount(0);

  // Flip top card turns over only the top card
  await deckPile.click();
  await alex.getByRole('button', { name: 'Flip top card' }).click();
  await expect(deckPile.locator('[data-h]')).not.toHaveAttribute('aria-label', 'Face-down card');

  // Select all then drag moves the whole pile, in order
  await alex.getByTestId('pile-Discard').click();
  await alex.getByRole('button', { name: 'Select all' }).click();
  await expect(alex.getByTestId('selection-count')).toHaveText('4 selected');
  await drag(
    alex,
    alex.getByTestId('fan-Discard').locator('[data-h]').last(),
    await center(alex, alex.getByRole('region', { name: 'Your hand' })),
  );
  await expect(hand(alex)).toHaveCount(4);
  await expect(alex.getByRole('region', { name: 'Discard' }).locator('[data-h]')).toHaveCount(0);

  // column: tap one card, then press it and slide down across two more: three selected
  const col = alex.getByTestId('row-P1').locator('[data-h]');
  await alex.getByRole('region', { name: 'P1' }).scrollIntoViewIfNeeded();
  const c0 = (await col.nth(0).boundingBox())!;
  await alex.mouse.click(c0.x + 12, c0.y + 8);
  await expect(alex.getByTestId('selection-count')).toHaveText('1 selected');
  const c2 = (await col.nth(2).boundingBox())!;
  await alex.mouse.move(c0.x + 12, c0.y + 8);
  await alex.mouse.down();
  await alex.mouse.move(c0.x + 12, c2.y + 8, { steps: 8 });
  await alex.mouse.move(c0.x + 12, c2.y + 10, { steps: 2 });
  await alex.mouse.up();
  await expect(alex.getByTestId('selection-count')).toHaveText('3 selected');
  await alex.getByRole('button', { name: 'Clear' }).click();
  // pull the second card sideways: it and the two on top of it move together
  const run = (await col.nth(1).boundingBox())!;
  const ends = [await col.nth(1).getAttribute('data-h'), await col.nth(3).getAttribute('data-h')];
  const to = await center(alex, alex.getByRole('region', { name: 'Discard' }));
  await alex.mouse.move(run.x + 12, run.y + 8);
  await alex.mouse.down();
  await alex.mouse.move(run.x + 80, run.y + 10, { steps: 6 });
  await alex.mouse.move(to.x, to.y, { steps: 10 });
  // the drawn copy shows the top card, with the last carried card peeking up behind it
  await expect(alex.getByTestId('drag-top')).toHaveAttribute('data-card', ends[1]!);
  await expect(alex.getByTestId('drag-peek')).toHaveAttribute('data-card', ends[0]!);
  const [peek, front] = [
    (await alex.getByTestId('drag-peek').boundingBox())!,
    (await alex.getByTestId('drag-top').boundingBox())!,
  ];
  expect(peek.y).toBeLessThan(front.y - 10);
  await expect(alex.getByTestId('drag-ghost').locator('em')).toHaveText('3');
  await alex.mouse.up();
  await expect(alex.getByTestId('row-P1').locator('[data-h]')).toHaveCount(1);
  await expect(alex.getByTestId('pile-Discard').locator('.dk-ct')).toHaveText('3');
  await ctx.close();
});

test('column runs on a phone: a slanting pull carries the run from the pressed card; scrub then pull drags from the card scrubbed to', async ({
  browser,
}) => {
  const { ctx, page: alex } = await newPlayer(browser, 'Alex', PHONE);
  await createTable(alex, 'Run table', { deck: 'builtin-standard-52' });
  await alex.getByRole('button', { name: 'Edit', exact: true }).click();
  await alex.getByRole('button', { name: '+ Add zone' }).click();
  await alex.locator('#dk-zn').fill('P1');
  await alex.locator('#dk-zl').selectOption('column');
  await alex.getByRole('button', { name: 'Add', exact: true }).click();
  await expect(alex.getByTestId('zone-added')).toContainText('Added');
  await alex.getByRole('dialog').getByRole('button', { name: 'Done', exact: true }).click();
  for (let i = 0; i < 3; i++) await alex.getByRole('button', { name: 'Move P1 earlier' }).click();
  await alex.getByRole('button', { name: 'Done', exact: true }).first().click();
  await deal(alex, 4, { justMe: true });
  await expect(hand(alex)).toHaveCount(4);
  const col = alex.getByTestId('row-P1').locator('[data-h]');
  for (let i = 0; i < 4; i++) {
    const b = (await alex.getByRole('region', { name: 'P1' }).boundingBox())!;
    // below the top bar, which can cover the zone's header on a phone
    await drag(alex, hand(alex).first(), { x: b.x + b.width / 2, y: Math.max(b.y + 14, 200) });
    await expect(col).toHaveCount(i + 1);
  }
  const names = await col.evaluateAll((els) => els.map((e) => e.getAttribute('aria-label')));
  const toHand = async (from: { x: number; y: number }, pts: { x: number; y: number }[]) => {
    const hb = (await alex.getByRole('region', { name: 'Your hand' }).boundingBox())!;
    const end = pts[pts.length - 1];
    await touchPath(alex, [
      from,
      ...pts,
      ...line(end, { x: hb.x + hb.width / 2, y: hb.y + hb.height / 2 }, 10),
    ]);
  };

  // press the second card and pull down and sideways in one slanting movement: it and the two on top of it go
  const c1 = (await col.nth(1).boundingBox())!;
  const a = { x: c1.x + 15, y: c1.y + 5 };
  await toHand(a, line(a, { x: a.x + 100, y: a.y + 130 }, 14).slice(1));
  await expect(col).toHaveCount(1);
  await expect(hand(alex)).toHaveCount(3);
  await expect(hand(alex).last()).toHaveAttribute('aria-label', names[3]!);

  // put them back, then scrub straight down from the second card to the third and pull sideways: two go
  for (let i = 0; i < 3; i++) {
    const b = (await alex.getByRole('region', { name: 'P1' }).boundingBox())!;
    await drag(alex, hand(alex).first(), { x: b.x + b.width / 2, y: Math.max(b.y + 14, 200) });
    await expect(col).toHaveCount(i + 2);
  }
  const s1 = (await col.nth(1).boundingBox())!;
  const s2 = (await col.nth(2).boundingBox())!;
  const b0 = { x: s1.x + 15, y: s1.y + 5 };
  const down = { x: b0.x + 2, y: s2.y + 5 };
  await toHand(b0, [
    ...line(b0, down, 6).slice(1),
    ...line(down, { x: down.x + 100, y: down.y + 4 }, 8).slice(1),
  ]);
  await expect(col).toHaveCount(2);
  await expect(hand(alex)).toHaveCount(2);
  await ctx.close();
});

test("multi-zone selection: picks from several zones and another player's hand move together in one move; one Undo; an unselected card leaves the picks", async ({
  browser,
}) => {
  const { ctx: c1, page: alex } = await newPlayer(browser, 'Alex');
  const { ctx: c2, page: sam } = await newPlayer(browser, 'Sam');
  await createTable(alex, 'Gather table', { deck: 'builtin-standard-52' });
  await joinTable(sam, 'Gather table');
  // an empty spread Middle to gather into
  await alex.getByRole('button', { name: 'Edit', exact: true }).click();
  await alex.getByRole('button', { name: '+ Add zone' }).click();
  await alex.locator('#dk-zn').fill('Middle');
  await alex.locator('#dk-zl').selectOption('spread');
  await alex.getByRole('button', { name: 'Add', exact: true }).click();
  await expect(alex.getByTestId('zone-added')).toContainText('Added');
  await alex.getByRole('dialog').getByRole('button', { name: 'Done', exact: true }).click();
  for (let i = 0; i < 3; i++) await alex.getByRole('button', { name: 'Move Middle earlier' }).click();
  await alex.getByRole('button', { name: 'Done', exact: true }).first().click();
  await deal(alex, 6, { justMe: true });
  await deal(alex, 2, { only: 'Sam' });
  await expect(hand(sam)).toHaveCount(2);
  const table = alex.getByTestId('row-Table').locator('[data-h]');
  for (let i = 0; i < 2; i++)
    await drag(alex, hand(alex).first(), await center(alex, alex.getByRole('region', { name: 'Table' })));
  await expect(table).toHaveCount(2);
  await expect(hand(alex)).toHaveCount(4);
  const label = (l: ReturnType<Page['locator']>) => l.getAttribute('aria-label');
  const [t0, t1] = [await label(table.nth(0)), await label(table.nth(1))];

  // the second Table card, then a hand card, then the first Table card: three picks in two zones
  await table.nth(1).click();
  await hand(alex).nth(1).click();
  await table.nth(0).click();
  const count = alex.getByTestId('selection-count');
  await expect(count).toHaveText('3 selected in 2 zones');
  const offered = await barLap(alex);
  expect(offered).not.toContain('Reverse');
  expect(offered).toContain('Flip');
  const h1 = await label(hand(alex).nth(1));

  // dragging an unselected card moves only it and keeps the picks
  await drag(alex, hand(alex).nth(3), await center(alex, alex.getByRole('region', { name: 'Discard' })));
  await expect(alex.getByTestId('pile-Discard').locator('.dk-ct')).toHaveText('1');
  await expect(count).toHaveText('3 selected in 2 zones');

  // dragging the picked hand card carries all three: grouped by zone in picking order (Table first), the hand card face up
  await alex.getByRole('region', { name: 'Middle' }).scrollIntoViewIfNeeded();
  await drag(
    alex,
    alex.getByTestId('row-hand').locator('.dk-sel'),
    await center(alex, alex.getByRole('region', { name: 'Middle' })),
  );
  const middle = alex.getByTestId('row-Middle').locator('[data-h]');
  await expect(middle).toHaveCount(3);
  expect(await middle.evaluateAll((els) => els.map((e) => e.getAttribute('aria-label')))).toEqual([
    t0,
    t1,
    h1,
  ]);
  await expect(table).toHaveCount(0);
  await expect(alex.getByRole('toolbar', { name: 'Selection' })).toHaveCount(0);
  // one Undo puts all three back
  await alex.getByRole('button', { name: 'Undo' }).click();
  await expect(middle).toHaveCount(0);
  await expect(table).toHaveCount(2);
  await expect(hand(alex)).toHaveCount(3);

  // a card back from Sam's hand and a Table card, together into Alex's hand: Sam is told
  await alex.getByTestId('seat-Sam').click();
  await alex.getByTestId('row-other-hand').locator('[data-h]').first().click();
  await table.nth(0).click();
  await expect(count).toHaveText('2 selected in 2 zones');
  // cards still in Sam's hand cannot be flipped where they lie: no More…, Paint on the bar
  await expect(alex.getByRole('button', { name: 'More…' })).toHaveCount(0);
  await expect(
    alex.getByRole('toolbar', { name: 'Selection' }).getByRole('button', { name: /^Paint/ }),
  ).toBeVisible();
  await drag(alex, table.nth(0), await center(alex, alex.getByRole('region', { name: 'Your hand' })));
  await expect(hand(alex)).toHaveCount(5);
  await expect(hand(sam)).toHaveCount(1);
  await expect(sam.getByText(/^Alex took .+ from your hand$/)).toBeVisible();
  await Promise.all([c1.close(), c2.close()]);
});

test('zone rows and width on a phone: seven compact columns share one line; Start a new row breaks it; two half-width spreads sit side by side', async ({
  browser,
}) => {
  const { ctx, page: dave } = await newPlayer(browser, 'Dave', PHONE);
  await createTable(dave, 'Solitaire rows', { deck: 'builtin-standard-52' });
  await dave.getByRole('button', { name: 'Edit', exact: true }).click();
  await dave.getByRole('button', { name: '+ Add zone' }).click();
  await dave.locator('#dk-zl').selectOption('column');
  await dave.getByText('Compact (small').click();
  for (const n of ['P1', 'P2', 'P3', 'P4', 'P5', 'P6', 'P7']) {
    await dave.locator('#dk-zn').fill(n);
    await dave.getByRole('button', { name: 'Add', exact: true }).click();
    await expect(dave.getByTestId('zone-added')).toHaveText(`Added ${n}`);
  }
  await dave.locator('#dk-zn').fill('Middle');
  await dave.locator('#dk-zl').selectOption('spread');
  await dave.getByText('Compact (small').click();
  await dave.getByRole('button', { name: 'Add', exact: true }).click();
  await expect(dave.getByTestId('zone-added')).toHaveText('Added Middle');
  await dave.getByRole('dialog').getByRole('button', { name: 'Done', exact: true }).click();
  // measured out of Edit mode (its buttons widen each zone)
  const editMode = (on: boolean) =>
    dave
      .getByRole('button', { name: on ? 'Edit' : 'Done', exact: true })
      .first()
      .click();
  await editMode(false);
  const box = async (name: string) => (await dave.getByRole('region', { name, exact: true }).boundingBox())!;
  const board = (await dave.locator('.dk-zones').boundingBox())!;

  // seven compact columns side by side on one line, inside the board
  const cols = await Promise.all(['P1', 'P2', 'P3', 'P4', 'P5', 'P6', 'P7'].map(box));
  for (const c of cols) expect(Math.abs(c.y - cols[0].y)).toBeLessThan(2);
  expect(cols[6].x + cols[6].width).toBeLessThanOrEqual(board.x + board.width + 0.5);

  // P4 set to start a new row: P1 to P3 stay, P4 to P7 go to the next line, starting at the edge
  await editMode(true);
  await dave.getByRole('button', { name: 'Edit P4' }).click();
  await dave.getByText('Start a new row').click();
  await dave.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(dave.getByRole('dialog')).toHaveCount(0);
  await editMode(false);
  await expect(async () => {
    const [p3, p4, p7] = await Promise.all(['P3', 'P4', 'P7'].map(box));
    expect(p4.y).toBeGreaterThan(p3.y + p3.height - 1);
    expect(Math.abs(p4.x - board.x)).toBeLessThan(2);
    expect(Math.abs(p7.y - p4.y)).toBeLessThan(2);
  }).toPass();

  // Table and Middle at half width share a line, each about half of it
  await editMode(true);
  // Middle right after Table
  for (let i = 0; i < 7; i++) await dave.getByRole('button', { name: 'Move Middle earlier' }).click();
  for (const n of ['Table', 'Middle']) {
    await dave.getByRole('button', { name: `Edit ${n}` }).click();
    await dave.locator('#dk-ew').selectOption('half');
    await dave.getByRole('button', { name: 'Save', exact: true }).click();
    await expect(dave.getByRole('dialog')).toHaveCount(0);
  }
  await editMode(false);
  await expect(async () => {
    const [t, m] = await Promise.all(['Table', 'Middle'].map(box));
    expect(Math.abs(t.y - m.y)).toBeLessThan(2);
    expect(Math.abs(t.width - board.width / 2)).toBeLessThan(8);
    expect(m.x).toBeGreaterThan(t.x);
  }).toPass();
  await ctx.close();
});

test('overlapped columns on a phone: seven bigger columns share one line; a new row splits them; drops on a strip, a header and below the cards land in that column', async ({
  browser,
}) => {
  const { ctx, page: dave } = await newPlayer(browser, 'Dave', PHONE);
  await createTable(dave, 'Overlap rows', { deck: 'builtin-standard-52' });
  await dave.getByRole('button', { name: 'Edit', exact: true }).click();
  await dave.getByRole('button', { name: '+ Add zone' }).click();
  await dave.locator('#dk-zl').selectOption('column');
  await dave.getByText('Overlap with neighbouring columns').click();
  for (const n of ['P1', 'P2', 'P3', 'P4', 'P5', 'P6', 'P7']) {
    await dave.locator('#dk-zn').fill(n);
    await dave.getByRole('button', { name: 'Add', exact: true }).click();
    await expect(dave.getByTestId('zone-added')).toHaveText(`Added ${n}`);
  }
  await dave.getByRole('dialog').getByRole('button', { name: 'Done', exact: true }).click();
  await dave.getByRole('button', { name: 'Done', exact: true }).first().click();
  const names = ['P1', 'P2', 'P3', 'P4', 'P5', 'P6', 'P7'];
  const box = async (name: string) => (await dave.getByRole('region', { name, exact: true }).boundingBox())!;
  await dave.getByTestId('overlap-group').scrollIntoViewIfNeeded();
  const board = (await dave.locator('.dk-zones').boundingBox())!;

  // one line, each column partly covering the one before, every column keeping a strip for its corner index
  const cols = await Promise.all(names.map(box));
  for (const c of cols) expect(Math.abs(c.y - cols[0].y)).toBeLessThan(2);
  for (let i = 1; i < 7; i++) {
    expect(cols[i].x - cols[i - 1].x).toBeGreaterThan(20);
    expect(cols[i].x).toBeLessThan(cols[i - 1].x + cols[i - 1].width);
  }
  expect(cols[6].x + cols[6].width).toBeLessThanOrEqual(board.x + board.width + 0.5);

  // the headers stay above the group's columns only: the group is its own stacking layer, so overlays cover them
  expect(await dave.getByTestId('overlap-group').evaluate((el) => getComputedStyle(el).isolation)).toBe(
    'isolate',
  );

  // drops on P3's visible strip, on its header and below its cards each land at the end of P3
  await deal(dave, 8, { justMe: true });
  await expect(hand(dave)).toHaveCount(8);
  const p3 = dave.getByTestId('row-P3').locator('[data-h]');
  const strip = async (i = 2) => {
    // at the top of the board, clear of the edge that scrolls it while carrying cards
    await dave.getByTestId('overlap-group').evaluate((el) => el.scrollIntoView({ block: 'start' }));
    const [a, b] = await Promise.all([box(names[i]), box(names[i + 1])]);
    return { x: (a.x + b.x) / 2, top: a.y, bottom: a.y + a.height };
  };
  // a taller P6 leaves room below P3's cards
  for (let i = 0; i < 4; i++) {
    const s6 = await strip(5);
    await drag(dave, hand(dave).first(), { x: s6.x, y: s6.top + 50 });
    await expect(dave.getByTestId('row-P6').locator('[data-h]')).toHaveCount(i + 1);
  }
  let s3 = await strip();
  await drag(dave, hand(dave).first(), { x: s3.x, y: s3.top + 50 });
  await expect(p3).toHaveCount(1);
  s3 = await strip();
  const second = await hand(dave).first().getAttribute('aria-label');
  const h3 = (await dave.getByTestId('ohead-P3').boundingBox())!;
  await drag(dave, hand(dave).first(), { x: h3.x + 10, y: h3.y + h3.height / 2 });
  await expect(p3).toHaveCount(2);
  await expect(p3.last()).toHaveAttribute('aria-label', second!);
  s3 = await strip();
  const third = await hand(dave).first().getAttribute('aria-label');
  const last = (await p3.last().boundingBox())!;
  expect(s3.bottom - (last.y + last.height)).toBeGreaterThan(30);
  await drag(dave, hand(dave).first(), { x: s3.x, y: last.y + last.height + 15 });
  await expect(p3).toHaveCount(3);
  await expect(p3.last()).toHaveAttribute('aria-label', third!);
  // bigger than compact cards
  expect((await p3.first().boundingBox())!.width).toBeGreaterThanOrEqual(63);

  // P4 set to start a new row: P1 to P3 stay, P4 to P7 form a second group on the next line
  await dave.getByRole('button', { name: 'Edit', exact: true }).click();
  // while editing, overlapped columns draw as ordinary columns so their edit buttons fit
  await expect(dave.getByTestId('overlap-group')).toHaveCount(0);
  await expect(dave.getByRole('button', { name: 'Move P4 later' })).toBeVisible();
  await dave.getByRole('button', { name: 'Edit P4' }).click();
  await dave.getByText('Start a new row').click();
  await dave.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(dave.getByRole('dialog')).toHaveCount(0);
  await dave.getByRole('button', { name: 'Done', exact: true }).first().click();
  await expect(dave.getByTestId('overlap-group')).toHaveCount(2);
  await expect(async () => {
    const [b3, b4, b7] = await Promise.all(['P3', 'P4', 'P7'].map(box));
    expect(b4.y).toBeGreaterThan(b3.y + b3.height - 1);
    expect(Math.abs(b7.y - b4.y)).toBeLessThan(2);
  }).toPass();
  await ctx.close();
});

test('scrubbing overlapped columns: along the headers picks a column in spread order; down its cards scrubs it in front and rests there; paint from there; a sideways pull drags a run', async ({
  browser,
}) => {
  const { ctx, page: dave } = await newPlayer(browser, 'Dave', PHONE);
  await createTable(dave, 'Overlap scrub', { deck: 'builtin-standard-52' });
  await dave.getByRole('button', { name: 'Edit', exact: true }).click();
  await dave.getByRole('button', { name: '+ Add zone' }).click();
  await dave.locator('#dk-zl').selectOption('column');
  await dave.getByText('Overlap with neighbouring columns').click();
  const names = ['P1', 'P2', 'P3', 'P4', 'P5', 'P6', 'P7'];
  for (const n of names) {
    await dave.locator('#dk-zn').fill(n);
    await dave.getByRole('button', { name: 'Add', exact: true }).click();
    await expect(dave.getByTestId('zone-added')).toHaveText(`Added ${n}`);
  }
  await dave.getByRole('dialog').getByRole('button', { name: 'Done', exact: true }).click();
  // the group first, so it sits near the top of the board
  for (const n of names)
    for (let i = 0; i < 3; i++) await dave.getByRole('button', { name: `Move ${n} earlier` }).click();
  await dave.getByRole('button', { name: 'Done', exact: true }).first().click();
  const group = dave.getByTestId('overlap-group');
  const box = async (name: string) => (await dave.getByRole('region', { name, exact: true }).boundingBox())!;
  const stripX = async (i: number) => {
    const [a, b] = await Promise.all([box(names[i]), box(names[i + 1])]);
    return (a.x + b.x) / 2;
  };
  await deal(dave, 9, { justMe: true });
  await expect(hand(dave)).toHaveCount(9);
  const p5 = dave.getByTestId('row-P5').locator('[data-h]');
  for (let i = 0; i < 6; i++) {
    const top = (await box('P5')).y;
    await drag(dave, hand(dave).first(), { x: await stripX(4), y: top + 40 });
    await expect(p5).toHaveCount(i + 1);
  }
  for (let i = 0; i < 2; i++) {
    const top = (await box('P6')).y;
    await drag(dave, hand(dave).first(), { x: await stripX(5), y: top + 40 });
  }
  await expect(dave.getByTestId('row-P6').locator('[data-h]')).toHaveCount(2);
  const labels = await p5.evaluateAll((els) => els.map((e) => e.getAttribute('aria-label')));
  const restHeight = (await group.boundingBox())!.height;

  // a vertical swipe on the group's empty space scrolls the board instead of scrubbing
  await group.evaluate((el) => el.scrollIntoView({ block: 'start' }));
  const gb = (await group.boundingBox())!;
  const top0 = await dave.locator('.dk-board').evaluate((el) => el.scrollTop);
  const sx = await stripX(0);
  await touchPath(dave, line({ x: sx, y: gb.y + 120 }, { x: sx, y: gb.y - 20 }, 10));
  await expect.poll(() => dave.locator('.dk-board').evaluate((el) => el.scrollTop)).not.toBe(top0);
  await expect(dave.getByTestId('loupe')).toHaveCount(0);
  await group.evaluate((el) => el.scrollIntoView({ block: 'start' }));

  // (centred from here on: the top of the board sits under the area tabs)
  await group.evaluate((el) => el.scrollIntoView({ block: 'center' }));
  // slide along the headers to P5 and lift: P5 stays on top of both neighbours, not magnified
  {
    const g0 = (await group.boundingBox())!;
    await touchPath(
      dave,
      line({ x: await stripX(0), y: g0.y + 11 }, { x: await stripX(4), y: g0.y + 11 }, 10),
    );
    const p5c = dave.getByRole('region', { name: 'P5' });
    await expect(p5c).toHaveClass(/\bfront\b/);
    await expect(p5c.locator('.dk-cslot.focus')).toHaveCount(0);
    const z = (n: string) =>
      dave.getByRole('region', { name: n }).evaluate((el) => Number(getComputedStyle(el).zIndex));
    expect(await z('P5')).toBeGreaterThan(await z('P4'));
    expect(await z('P5')).toBeGreaterThan(await z('P6'));
    // to its right each column sits below the one to its left, as in a spread
    expect(await z('P6')).toBeGreaterThan(await z('P7'));
    expect(await z('P4')).toBeGreaterThan(await z('P3'));
    // and nothing is magnified
    expect(await p5.evaluateAll((els) => els.filter((e) => (e as HTMLElement).style.scale).length)).toBe(0);
  }

  // down into P6's cards and back up, lifting over its header: P6 stays on top, no longer magnified
  {
    const g1 = (await group.boundingBox())!;
    const x4 = await stripX(5);
    const deep = g1.y + 70;
    await touchPath(dave, [
      ...line({ x: x4, y: g1.y + 11 }, { x: x4 + 2, y: deep }, 8),
      ...line({ x: x4 + 2, y: deep }, { x: x4, y: g1.y + 14 }, 8).slice(1),
    ]);
    const p4c = dave.getByRole('region', { name: 'P6' });
    await expect(p4c).toHaveClass(/\bfront\b/);
    await expect(p4c.locator('.dk-cslot.focus')).toHaveCount(0);
    expect(
      await dave
        .getByTestId('row-P6')
        .locator('[data-h]')
        .evaluateAll((els) => els.filter((e) => (e as HTMLElement).style.scale).length),
    ).toBe(0);
    await expect(dave.getByRole('region', { name: 'P5' })).not.toHaveClass(/\bfront\b/);
  }

  // press P1's header and slide along the headers to P5: P5 is picked and raised above its neighbours, its cards not magnified
  const g = (await group.boundingBox())!;
  const head = g.y + 11;
  const x1 = await stripX(0);
  const x5 = await stripX(4);
  const p5Col = dave.getByRole('region', { name: 'P5' });
  const slot3 = (await p5Col.locator('.dk-cslot').nth(2).boundingBox())!;
  const y3 = slot3.y + slot3.height / 2;
  const loupe = dave.getByTestId('loupe');
  const cdp = await touchPath(dave, line({ x: x1, y: head }, { x: x5, y: head }, 10), { release: false });
  await expect(dave.getByTestId('ohead-P5')).toHaveClass(/\bpick\b/);
  await expect(loupe).toBeVisible();
  await expect(p5Col).toHaveClass(/\bfront\b/);
  expect(await p5.evaluateAll((els) => els.filter((e) => (e as HTMLElement).style.scale).length)).toBe(0);
  // then down its cards to the third: an ordinary column scrub, with P5 in front of its neighbours
  for (const pt of line({ x: x5, y: head }, { x: x5 + 2, y: y3 }, 8).slice(1)) {
    await dave.waitForTimeout(20);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [pt] });
  }
  await expect(p5Col).toHaveClass(/\bfront\b/);
  await expect(dave.getByTestId('ohead-P5')).not.toHaveClass(/\bpick\b/);
  // the large card never covers the columns
  const clear = async () => {
    const [lb, gb2] = [(await loupe.boundingBox())!, (await group.boundingBox())!];
    expect(lb.y + lb.height <= gb2.y + 1 || lb.y >= gb2.y + gb2.height - 1).toBe(true);
  };
  await clear();
  await expect(dave.getByRole('toolbar', { name: 'Selection' })).toHaveCount(0);
  await dave.waitForTimeout(20);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });

  // it rests in front on P5's third card, magnified; the layout and height are unchanged and no header is covered
  await expect(p5Col).toHaveClass(/\bfront\b/);
  await expect(loupe).toHaveCount(0);
  const focused = p5Col.locator('.dk-cslot.focus [data-h]');
  await expect(focused).toHaveAttribute('aria-label', labels[2]!);
  // every card of the column stays below the header strip
  {
    const hb = (await dave.getByTestId('ohead-P5').boundingBox())!;
    for (const c of await p5.all())
      expect((await c.boundingBox())!.y).toBeGreaterThanOrEqual(hb.y + hb.height);
  }
  expect(Number(await focused.evaluate((el) => (el as HTMLElement).style.scale || '1'))).toBeGreaterThan(1.1);
  expect(Math.abs((await group.boundingBox())!.height - restHeight)).toBeLessThan(1);
  for (const n of names) {
    const hb = (await dave.getByTestId(`ohead-${n}`).boundingBox())!;
    const hit = await dave.evaluate(
      ([x, y]) =>
        document.elementFromPoint(x, y)?.closest('[data-testid^="ohead-"]')?.getAttribute('data-testid'),
      [hb.x + 8, hb.y + hb.height / 2],
    );
    expect(hit).toBe(`ohead-${n}`);
  }
  await expect(dave.getByRole('toolbar', { name: 'Selection' })).toHaveCount(0);
  await dave.screenshot({ path: 'test-results/og-rest.png' });

  // a scrub that starts on a card: the large card stays clear of the columns too
  {
    const [t0, t3] = [
      (await p5Col.locator('.dk-cslot').nth(0).boundingBox())!,
      (await p5Col.locator('.dk-cslot').nth(3).boundingBox())!,
    ];
    const cdp2 = await touchPath(
      dave,
      line({ x: t0.x + 20, y: t0.y + 6 }, { x: t0.x + 22, y: t3.y + 6 }, 8),
      {
        release: false,
      },
    );
    await expect(loupe).toBeVisible();
    await clear();
    await dave.waitForTimeout(20);
    await cdp2.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  }

  // tap the third card, then paint down across the next two: three selected
  const sl = async (i: number) => (await p5Col.locator('.dk-cslot').nth(i).boundingBox())!;
  const s2 = await sl(2);
  await dave.touchscreen.tap(s2.x + 20, s2.y + 6);
  const count = dave.getByTestId('selection-count');
  await expect(count).toHaveText('1 selected');
  const [a, b] = [await sl(2), await sl(4)];
  await touchPath(dave, line({ x: a.x + 20, y: a.y + 6 }, { x: a.x + 22, y: b.y + 6 }, 10));
  await expect(count).toHaveText('3 selected');
  await dave.getByRole('button', { name: 'Clear' }).click();
  await expect(dave.getByRole('toolbar', { name: 'Selection' })).toHaveCount(0);
  // a press outside the group sends P5 back into spread order
  await dave.getByRole('region', { name: 'Table' }).click({ position: { x: 5, y: 5 } });
  await group.evaluate((el) => el.scrollIntoView({ block: 'start' }));
  await expect(p5Col).not.toHaveClass(/\bfront\b/);

  // press its second card and pull it sideways onto the hand: it and the four cards on top of it go
  const c1 = (await p5Col.locator('.dk-cslot').nth(1).boundingBox())!;
  const from = { x: c1.x + 12, y: c1.y + 6 };
  const hb = (await dave.getByRole('region', { name: 'Your hand' }).boundingBox())!;
  await touchPath(dave, [
    from,
    ...line(from, { x: from.x - 90, y: from.y + 6 }, 8).slice(1),
    ...line({ x: from.x - 90, y: from.y + 6 }, { x: hb.x + hb.width / 2, y: hb.y + hb.height / 2 }, 10),
  ]);
  await expect(p5).toHaveCount(1);
  await expect(hand(dave)).toHaveCount(6);
  await expect(hand(dave).last()).toHaveAttribute('aria-label', labels[5]!);
  await ctx.close();
});

test('collapsible hands on a phone: the chevron folds my hand; the table default; my choice wins and survives a reload; a drop on the bar; arrivals open it for a moment; the players and areas fold away', async ({
  browser,
}) => {
  const { ctx, page: dave } = await newPlayer(browser, 'Dave', PHONE);
  await createTable(dave, 'Hand bar', { deck: 'builtin-standard-52' });
  const dock = dave.getByRole('region', { name: 'Your hand' });
  const height = async () => (await dock.boundingBox())!.height;
  const settings = async (fn: () => Promise<void>) => {
    await dave.getByRole('button', { name: 'Table settings' }).click();
    await fn();
    await dave.getByRole('dialog').getByRole('button', { name: 'Close', exact: true }).click();
    await expect(dave.getByRole('dialog')).toHaveCount(0);
  };
  expect(await height()).toBeGreaterThan(100);

  // the chevron folds it to a thin bar and opens it again
  await dave.getByRole('button', { name: 'Collapse your hand' }).click();
  await expect.poll(height).toBeLessThan(45);
  await expect(dock).toContainText('Your hand');
  await dave.getByRole('button', { name: 'Open your hand' }).click();
  await expect.poll(height).toBeGreaterThan(100);

  // the host's table default: Collapse when empty (the quick open ends with the press outside)
  await settings(() => dave.locator('#shand').selectOption('auto'));
  await expect.poll(height).toBeLessThan(45);
  // a card arriving opens it, and it stays open while it holds cards
  await deal(dave, 2, { justMe: true });
  await expect(hand(dave)).toHaveCount(2);
  await dave.waitForTimeout(3000);
  expect(await height()).toBeGreaterThan(100);

  // my own choice wins, and survives a reload
  await settings(() => dave.locator('#smyhand').selectOption('collapsed'));
  await expect.poll(height).toBeLessThan(45);
  await dave.reload();
  await expect(dave.getByRole('button', { name: 'Table settings' })).toBeVisible();
  await expect.poll(height).toBeLessThan(45);
  await expect(dave.getByRole('button', { name: 'Open your hand' })).toBeVisible();

  // carrying a card over the bar opens the hand row; the card lands there and the hand folds back
  const bar = await center(dave, dock);
  await drag(dave, dave.getByTestId('pile-Standard 52').locator('[data-h]').first(), bar, 0, async () => {
    await expect.poll(height).toBeGreaterThan(100);
  });
  await expect(dave.getByRole('region', { name: 'Your hand' })).toContainText('3');
  await expect.poll(height).toBeLessThan(45);

  // cards dealt to the folded hand open it for a moment, then it folds back
  await dave.waitForTimeout(1600); // (a moment after my own drop on it, which does not flash it)
  await deal(dave, 1, { justMe: true });
  await expect.poll(height, { timeout: 2000 }).toBeGreaterThan(100);
  await expect.poll(height, { timeout: 5000 }).toBeLessThan(45);
  // a press inside while it is open keeps it open until a press outside
  await deal(dave, 1, { justMe: true });
  await expect.poll(height, { timeout: 2000 }).toBeGreaterThan(100);
  await dock.click({ position: { x: 5, y: 5 } });
  await dave.waitForTimeout(3200);
  expect(await height()).toBeGreaterThan(100);
  await dave.getByRole('region', { name: 'Table' }).click({ position: { x: 5, y: 5 } });
  await expect.poll(height).toBeLessThan(45);
  await expect(hand(dave)).toHaveCount(0);

  // the player chips and area tabs fold away; the top line stays; it is remembered after a reload
  await dave.getByRole('button', { name: 'Hide players and areas' }).click();
  await expect(dave.getByRole('list', { name: 'Players' })).toHaveCount(0);
  await expect(dave.getByRole('navigation', { name: 'Areas' })).toHaveCount(0);
  await expect(dave.getByRole('button', { name: 'Back to lobby' })).toBeVisible();
  await dave.reload();
  await expect(dave.getByRole('button', { name: 'Table settings' })).toBeVisible();
  await expect(dave.getByRole('list', { name: 'Players' })).toHaveCount(0);
  await dave.getByRole('button', { name: 'Show players and areas' }).click();
  await expect(dave.getByRole('list', { name: 'Players' })).toBeVisible();
  await expect(dave.getByRole('navigation', { name: 'Areas' })).toBeVisible();
  await ctx.close();
});

test('Deal sheet: draw several (Just me), deal to one player, and be told when the pile runs out', async ({
  browser,
}) => {
  const { ctx: c1, page: alex } = await newPlayer(browser, 'Alex');
  const { ctx: c2, page: sam } = await newPlayer(browser, 'Sam');
  const { ctx: c3, page: kim } = await newPlayer(browser, 'Kim');
  await createTable(alex, 'Deal table', { deck: 'builtin-standard-52' });
  await joinTable(sam, 'Deal table');
  await joinTable(kim, 'Deal table');
  await deal(alex, 3, { justMe: true });
  await expect(hand(alex)).toHaveCount(3);
  await expect(hand(sam)).toHaveCount(0);
  await deal(alex, 2, { only: 'Sam' });
  await expect(hand(sam)).toHaveCount(2);
  await expect(hand(kim)).toHaveCount(0);
  await expect(hand(alex)).toHaveCount(3);
  // 47 left: dealing 16 each to all three runs out after 47
  await deal(alex, 16);
  await expect(alex.getByText('ran out after 47 cards')).toBeVisible();
  await expect(alex.getByTestId('pile-Standard 52').locator('[data-h]')).toHaveCount(0);
  await Promise.all([c1.close(), c2.close(), c3.close()]);
});

test("hands while viewing: drop into another player's hand row; every transfer is announced to everyone", async ({
  browser,
}) => {
  const { ctx: c1, page: dave } = await newPlayer(browser, 'Dave');
  const { ctx: c2, page: sally } = await newPlayer(browser, 'Sally');
  const { ctx: c3, page: fred } = await newPlayer(browser, 'Fred');
  await createTable(dave, 'Give table', { deck: 'builtin-standard-52' });
  await joinTable(sally, 'Give table');
  await joinTable(fred, 'Give table');
  await deal(dave, 2);
  await expect(hand(sally)).toHaveCount(2);
  // Dave, viewing Sally's side, drops a card from his hand onto her hand row: it lands at the end
  await dave.getByTestId('seat-Sally').click();
  const given = await hand(dave).first().getAttribute('aria-label');
  await drag(
    dave,
    hand(dave).first(),
    await center(dave, dave.getByRole('region', { name: "Sally's hand" })),
  );
  await expect(hand(sally)).toHaveCount(3);
  await expect(hand(sally).last()).toHaveAttribute('aria-label', given!);
  await expect(fred.getByText(/^Dave passed .+ to Sally$/)).toBeVisible();
  await expect(sally.getByText(/^Dave passed you /)).toBeVisible();
  // a take is announced to everyone too; Fred learns no hidden card
  await drag(
    dave,
    dave.getByTestId('row-other-hand').locator('[data-h]').first(),
    await center(dave, dave.getByRole('region', { name: 'Your hand' })),
  );
  await expect(fred.getByText("Dave took 1 card from Sally's hand")).toBeVisible();
  await expect(sally.getByText(/^Dave took .+ from your hand$/)).toBeVisible();
  await Promise.all([c1.close(), c2.close(), c3.close()]);
});

test("per-player zones in areas: every player's copies together with their colors; one player's copy pinned; Add zone stays open", async ({
  browser,
}) => {
  const { ctx: c1, page: dave } = await newPlayer(browser, 'Dave');
  const { ctx: c2, page: sally } = await newPlayer(browser, 'Sally');
  await createTable(dave, 'Bank table', { deck: 'builtin-standard-52' });
  await joinTable(sally, 'Bank table');

  // add two similar zones without reopening the sheet: P1, then P2
  await dave.getByRole('button', { name: 'Edit', exact: true }).click();
  await dave.getByRole('button', { name: '+ Add zone' }).click();
  await dave.locator('#dk-zn').fill('P1');
  await dave.locator('#dk-zl').selectOption('column');
  await dave.getByRole('button', { name: 'Add', exact: true }).click();
  await expect(dave.getByTestId('zone-added')).toHaveText('Added P1');
  await dave.locator('#dk-zn').fill('P2');
  await expect(dave.locator('#dk-zl')).toHaveValue('column');
  await dave.getByRole('button', { name: 'Add', exact: true }).click();
  await expect(dave.getByTestId('zone-added')).toHaveText('Added P2');
  // a per-player Bank shown as every player's copy
  await dave.locator('#dk-zn').fill('Bank');
  await dave.locator('#dk-zl').selectOption('spread');
  await dave.getByText('One per player').click();
  await dave.locator('#dk-zc').selectOption('all');
  await dave.getByRole('button', { name: 'Add', exact: true }).click();
  await expect(dave.getByTestId('zone-added')).toHaveText('Added Bank');
  await dave.getByRole('dialog').getByRole('button', { name: 'Done', exact: true }).click();
  await expect(dave.getByRole('region', { name: 'P1' })).toBeVisible();
  await expect(dave.getByRole('region', { name: 'P2' })).toBeVisible();
  const block = dave.getByRole('region', { name: "Every player's Bank" });
  await expect(block.getByRole('region', { name: "Dave's Bank" })).toBeVisible();
  await expect(block.getByRole('region', { name: "Sally's Bank" })).toBeVisible();
  // by player: each player's row carries their color strip and name
  await expect(block.getByRole('group', { name: "Sally's zones" })).toContainText('Sally');
  await dave.getByRole('button', { name: 'Done', exact: true }).first().click();

  // a card dropped on Sally's row lands in Sally's Bank
  await deal(dave, 1, { justMe: true });
  await drag(
    dave,
    hand(dave).first(),
    await center(dave, block.getByRole('region', { name: "Sally's Bank" })),
  );
  await expect(
    sally
      .getByRole('region', { name: "Every player's Bank" })
      .getByRole('region', { name: "Sally's Bank" })
      .locator('[data-h]'),
  ).toHaveCount(1);

  // Sally pins Dave's copy in a new area: it keeps Dave's name whoever's side is shown
  await sally.getByRole('button', { name: 'Map', exact: true }).click();
  await sally.getByRole('button', { name: '+ New area' }).click();
  await sally.locator('#dk-an').fill('Rivals');
  await sally.getByRole('button', { name: 'Add area' }).click();
  await sally.getByRole('button', { name: '+ Show zones from other areas' }).click();
  await sally.getByRole('dialog').locator('label', { hasText: 'Bank' }).click();
  await sally.locator('#dk-copies').selectOption({ label: "Dave's copy" });
  await sally.getByRole('button', { name: 'Show 1 zone here' }).click();
  await expect(sally.getByRole('region', { name: "Dave's Bank" })).toBeVisible();
  await expect(dave.getByText("Sally added Dave's Bank to Rivals")).toBeVisible();
  await Promise.all([c1.close(), c2.close()]);
});

test("player menu: holding a chip offers that player's side, Show their hand and turn actions", async ({
  browser,
}) => {
  const { ctx: c1, page: dave } = await newPlayer(browser, 'Dave', PHONE);
  const { ctx: c2, page: sally } = await newPlayer(browser, 'Sally', PHONE);
  await createTable(dave, 'Menu table', { deck: 'builtin-standard-52' });
  await joinTable(sally, 'Menu table');
  await deal(dave, 2);
  await dave.getByTestId('mode-chip').click();
  await dave.getByRole('button', { name: 'Switch' }).click();
  await settle(dave);
  const chip = await center(dave, dave.getByTestId('seat-Sally'));
  await touchPath(dave, [chip], { holdMs: 750 });
  const menu = dave.getByRole('dialog', { name: "Sally's menu" });
  await expect(menu.getByRole('button', { name: "See Sally's side" })).toBeVisible();
  await expect(menu.getByRole('button', { name: "Show Sally's hand" })).toBeVisible();
  await menu.getByRole('button', { name: "Make it Sally's turn" }).click();
  await dave.getByRole('button', { name: 'Make it their turn' }).click();
  await expect(sally.getByTestId('turn-bar')).toHaveText(/your turn/);
  // Show from the menu goes to her side with her hand shown
  await touchPath(dave, [chip], { holdMs: 750 });
  await dave
    .getByRole('dialog', { name: "Sally's menu" })
    .getByRole('button', { name: "Show Sally's hand" })
    .click();
  await expect(dave.getByTestId('row-other-hand').locator('[data-h]').first()).not.toHaveAttribute(
    'aria-label',
    'Face-down card',
  );
  await expect(sally.getByText('Dave is viewing your hand')).toBeVisible();
  await Promise.all([c1.close(), c2.close()]);
});

test("player rows everywhere: the shown player's copies form that player's row; a lone zone too; shared zones split runs", async ({
  browser,
}) => {
  const { ctx: c1, page: dave } = await newPlayer(browser, 'Dave');
  const { ctx: c2, page: sally } = await newPlayer(browser, 'Sally');
  await createTable(dave, 'Rows table', { deck: 'builtin-standard-52' });
  await joinTable(sally, 'Rows table');
  // Mine holds P1 to P3 as the shown player's copy
  await dave.getByRole('button', { name: 'Map', exact: true }).click();
  await dave.getByRole('button', { name: '+ New area' }).click();
  await dave.locator('#dk-an').fill('Mine');
  await dave.getByRole('button', { name: 'Add area' }).click();
  await dave.getByRole('button', { name: '+ Add zone' }).click();
  await dave.locator('#dk-zl').selectOption('column');
  await dave.getByText('One per player').click();
  // player-rows-follow-compact: zones in player rows are compact only when set so
  await dave.getByText('Compact (small').click();
  for (const n of ['P1', 'P2', 'P3']) {
    await dave.locator('#dk-zn').fill(n);
    await dave.getByRole('button', { name: 'Add', exact: true }).click();
    await expect(dave.getByTestId('zone-added')).toHaveText(`Added ${n}`);
  }
  await dave.getByRole('dialog').getByRole('button', { name: 'Done', exact: true }).click();
  await dave.getByRole('button', { name: 'Done', exact: true }).first().click();

  // one row for the shown player, three compact columns with short titles
  const block = dave.getByRole('region', { name: 'P1, P2, P3, by player' });
  await expect(block.getByRole('group')).toHaveCount(1);
  const daveRow = block.getByRole('group', { name: "Dave's zones" });
  await expect(daveRow.getByRole('region')).toHaveCount(3);
  await expect(daveRow.getByRole('region', { name: "Dave's P1" })).toHaveClass(/compact/);
  await expect(daveRow.getByRole('region', { name: "Dave's P1" }).locator('.dk-zh b')).toHaveText('P1');
  // Sally's side shows Sally's row
  await dave.getByTestId('seat-Sally').click();
  await expect(block.getByRole('group', { name: "Sally's zones" }).getByRole('region')).toHaveCount(3);
  await dave.getByTestId('seat-Dave').click();
  await expect(block.getByRole('group', { name: "Dave's zones" })).toBeVisible();

  // a shared zone between player zones splits the run into two rows
  await dave.getByRole('button', { name: 'Edit', exact: true }).click();
  await dave.getByRole('button', { name: '+ Add zone' }).click();
  await dave.locator('#dk-zl').selectOption('spread');
  await dave.locator('#dk-zn').fill('Middle');
  await dave.getByRole('button', { name: 'Add', exact: true }).click();
  await expect(dave.getByTestId('zone-added')).toHaveText('Added Middle');
  await dave.getByRole('dialog').getByRole('button', { name: 'Done', exact: true }).click();
  await dave.getByRole('button', { name: 'Move Middle earlier' }).click();
  // zones inside a row keep their own edit controls
  await expect(dave.getByRole('button', { name: 'Move P2 earlier' })).toBeVisible();
  await dave.getByRole('button', { name: 'Done', exact: true }).first().click();
  await expect(dave.getByRole('region', { name: 'P1, P2, by player' })).toBeVisible();
  await expect(dave.getByRole('region', { name: 'P3, by player' })).toBeVisible();

  // a lone per-player zone is a row too
  await dave.getByRole('button', { name: 'Map', exact: true }).click();
  await dave.getByRole('button', { name: '+ New area' }).click();
  await dave.locator('#dk-an').fill('Solo');
  await dave.getByRole('button', { name: 'Add area' }).click();
  await dave.getByRole('button', { name: '+ Show zones from other areas' }).click();
  await dave.getByRole('dialog').locator('label', { hasText: 'P2' }).click();
  await dave.locator('#dk-copies').selectOption('viewed');
  await dave.getByRole('button', { name: 'Show 1 zone here' }).click();
  await dave.getByRole('button', { name: 'Done', exact: true }).first().click();
  await expect(
    dave
      .getByRole('region', { name: 'P2, by player' })
      .getByRole('group', { name: "Dave's zones" })
      .getByRole('region'),
  ).toHaveCount(1);
  await Promise.all([c1.close(), c2.close()]);
});

test("by player: several per-player zones shown at once, compact, one row per player; drop into one player's column", async ({
  browser,
}) => {
  const { ctx: c1, page: dave } = await newPlayer(browser, 'Dave');
  const { ctx: c2, page: sally } = await newPlayer(browser, 'Sally');
  await createTable(dave, 'Overview table', { deck: 'builtin-standard-52' });
  await joinTable(sally, 'Overview table');
  // Tableaus holds P1 to P3, one per player, compact
  await dave.getByRole('button', { name: 'Map', exact: true }).click();
  await dave.getByRole('button', { name: '+ New area' }).click();
  await dave.locator('#dk-an').fill('Tableaus');
  await dave.getByRole('button', { name: 'Add area' }).click();
  await dave.getByRole('button', { name: '+ Add zone' }).click();
  await dave.locator('#dk-zl').selectOption('column');
  await dave.getByText('One per player').click();
  await dave.getByText('Compact (small').click();
  for (const n of ['P1', 'P2', 'P3']) {
    await dave.locator('#dk-zn').fill(n);
    await dave.getByRole('button', { name: 'Add', exact: true }).click();
    await expect(dave.getByTestId('zone-added')).toHaveText(`Added ${n}`);
  }
  await dave.getByRole('dialog').getByRole('button', { name: 'Done', exact: true }).click();
  await expect(dave.getByRole('region', { name: "Dave's P1" })).toHaveClass(/compact/);
  await dave.getByRole('button', { name: 'Done', exact: true }).first().click();

  // a public area shows all three at once, every player's copy, by player
  await dave.getByRole('button', { name: 'Map', exact: true }).click();
  await dave.getByRole('button', { name: '+ New area' }).click();
  await dave.locator('#dk-an').fill('Full public');
  await dave.getByRole('button', { name: 'Add area' }).click();
  await dave.getByRole('button', { name: '+ Show zones from other areas' }).click();
  for (const n of ['P1', 'P2', 'P3']) await dave.getByRole('dialog').locator('label', { hasText: n }).click();
  await expect(dave.locator('#dk-copies')).toHaveValue('all');
  await dave.getByRole('button', { name: 'Show 3 zones here' }).click();
  const block = dave.getByRole('region', { name: "Every player's P1, P2, P3" });
  await expect(block.getByRole('group')).toHaveCount(2);
  const sallyRow = block.getByRole('group', { name: "Sally's zones" });
  await expect(sallyRow.getByRole('region')).toHaveCount(3);
  await dave.getByRole('button', { name: 'Done', exact: true }).first().click();

  // drop into Sally's P3 from the row (deal from Main first)
  await dave.getByRole('button', { name: 'Main', exact: true }).click();
  await deal(dave, 1, { justMe: true });
  await expect(hand(dave)).toHaveCount(1);
  await dave.getByRole('button', { name: /^Full public/ }).click();
  await drag(
    dave,
    hand(dave).first(),
    await center(dave, sallyRow.getByRole('region', { name: "Sally's P3" })),
  );
  await sally.getByRole('button', { name: /^Full public/ }).click();
  await expect(
    sally
      .getByRole('group', { name: "Sally's zones" })
      .getByRole('region', { name: "Sally's P3" })
      .locator('[data-h]'),
  ).toHaveCount(1);
  await Promise.all([c1.close(), c2.close()]);
});

test('double tap flips; All face down; the hand stays put when selecting; Paint off looks without painting; telescoping focus; a full deck fans out in one row', async ({
  browser,
}) => {
  const { ctx, page: alex } = await newPlayer(browser, 'Alex');
  await createTable(alex, 'Select table', { deck: 'builtin-standard-52' });
  const deckPile = alex.getByTestId('pile-Standard 52');
  // a full deck fans out in four rows of 13
  const top = await center(alex, deckPile.locator('[data-h]'));
  await alex.mouse.move(top.x, top.y);
  await alex.mouse.down();
  await alex.mouse.move(top.x + 40, top.y + 2, { steps: 6 });
  await alex.mouse.up();
  // one row, like the drop lens, whatever the pile's size
  await expect(alex.locator('.dk-fan .dk-row')).toHaveCount(1);
  await expect(alex.getByTestId('fan-Standard 52').locator('[data-h]')).toHaveCount(52);
  await alex.getByRole('button', { name: 'Main', exact: true }).click();
  // double tap the face-down deck: its top card flips face up
  await deckPile.locator('[data-h]').dblclick();
  await expect(deckPile.locator('[data-h]')).not.toHaveAttribute('aria-label', 'Face-down card');
  // All face down turns it back
  await deckPile.click();
  await alex.getByRole('button', { name: 'All face down' }).click();
  await expect(deckPile.locator('[data-h]')).toHaveAttribute('aria-label', 'Face-down card');

  // a 30-card hand
  await deal(alex, 30, { justMe: true });
  await expect(hand(alex)).toHaveCount(30);
  // selecting does not move the hand: the toolbar takes the bottom tabs' place
  const before = (await alex.getByRole('region', { name: 'Your hand' }).boundingBox())!;
  await hand(alex).nth(2).click();
  await expect(alex.getByTestId('selection-count')).toHaveText('1 selected');
  await expect(alex.getByRole('navigation', { name: 'Panels' })).toHaveCount(0);
  const after = (await alex.getByRole('region', { name: 'Your hand' }).boundingBox())!;
  expect(after.y).toBe(before.y);

  // paint from the selected card: press it and slide across the next three, and they join the selection
  // (measured once the 30-card hand has settled: a slow machine is still laying it out)
  await settle(alex);
  const slots = await alex
    .getByTestId('row-hand')
    .locator('.dk-slot')
    .evaluateAll((els) =>
      els.map((e) => e.getBoundingClientRect()).map((r) => ({ x: r.left, y: r.top, h: r.height })),
    );
  const py = slots[2].y + slots[2].h - 20;
  await alex.mouse.move(slots[2].x + 2, py);
  await alex.mouse.down();
  for (const k of [3, 4, 5]) await alex.mouse.move(slots[k].x + 3, py, { steps: 4 });
  await alex.mouse.up();
  await expect(alex.getByTestId('selection-count')).toHaveText('4 selected');
  // tapping a selected card deselects it
  await hand(alex).nth(5).click();
  await expect(alex.getByTestId('selection-count')).toHaveText('3 selected');
  // a stroke that starts on an unselected card erases: cards 2 and 3 are deselected, card 4 stays
  await alex.getByRole('region', { name: 'Table' }).click({ position: { x: 5, y: 5 } });
  await alex.mouse.move(slots[1].x + 3, py);
  await alex.mouse.down();
  for (const k of [2, 3]) await alex.mouse.move(slots[k].x + 3, py, { steps: 4 });
  await alex.mouse.up();
  await expect(alex.getByTestId('selection-count')).toHaveText('1 selected');
  await expect(alex.getByTestId('row-hand').locator('.dk-sel')).toHaveCount(1);
  await expect(hand(alex).nth(4)).toHaveClass(/dk-sel/);
  // back to just card 2 selected for what follows
  await alex.getByRole('button', { name: 'Clear' }).click();
  await alex.getByRole('region', { name: 'Table' }).click({ position: { x: 5, y: 5 } });
  await hand(alex).nth(2).click();
  await expect(alex.getByTestId('selection-count')).toHaveText('1 selected');

  // Paint off: a scrub only looks; the card left in focus shows whole and can be tapped
  await more(alex, 'Paint on');
  // Paint toggles and stays on the bar
  await expect(
    alex.getByRole('toolbar', { name: 'Selection' }).getByRole('button', { name: 'Paint off' }),
  ).toHaveAttribute('aria-pressed', 'false');
  const row = (await alex.getByTestId('row-hand').boundingBox())!;
  const y = row.y + row.height - 20;
  await alex.mouse.move(row.x + 60, y);
  await alex.mouse.down();
  await alex.mouse.move(row.x + 120, y, { steps: 8 });
  // smooth: no card moves while the finger scrubs (only magnification follows it)
  const lefts = () =>
    alex
      .getByTestId('row-hand')
      .locator('.dk-slot')
      .evaluateAll((els) => els.map((e) => (e as HTMLElement).style.left));
  const mid = await lefts();
  await alex.mouse.move(row.x + 180, y, { steps: 8 });
  await alex.waitForTimeout(250);
  expect(await lefts()).toEqual(mid);
  await alex.waitForTimeout(250);
  const scales = () =>
    alex
      .getByTestId('row-hand')
      .locator('.dk-slot > .card')
      .evaluateAll((els) => els.map((e) => (e as HTMLElement).style.scale));
  const held = await scales();
  expect(held.some((s) => s !== '')).toBe(true);
  await alex.mouse.up();
  await expect(alex.getByTestId('selection-count')).toHaveText('1 selected');
  const focus = alex.getByTestId('row-hand').locator('.dk-slot.focus [data-h]');
  await expect(focus).toHaveCount(1);
  // at rest the row stays exactly as it was just before the finger lifted: same places, same magnification
  await alex.waitForTimeout(300);
  expect(await lefts()).toEqual(mid);
  expect(await scales()).toEqual(held);
  // the magnified neighbour after the focus is easy to tap
  const next = alex.getByTestId('row-hand').locator('.dk-slot.focus + .dk-slot [data-h]');
  const nextName = await next.getAttribute('aria-label');
  // a point where it is the card on top (the focus and the cards after it overlap it)
  const spot = await next.evaluate((el) => {
    const r = el.getBoundingClientRect();
    for (let x = r.right - 2; x > r.left; x -= 2) {
      const y = r.top + r.height / 2;
      if (document.elementFromPoint(x, y)?.closest('[data-h]') === el) return { x, y };
    }
    return null;
  });
  expect(spot).not.toBeNull();
  await alex.mouse.click(spot!.x, spot!.y);
  await expect(alex.getByTestId('selection-count')).toHaveText('2 selected');
  await expect(alex.getByTestId('row-hand').locator('.dk-sel')).toHaveCount(2);
  await expect(alex.getByTestId('row-hand').locator(`.dk-sel[aria-label="${nextName}"]`)).toHaveCount(1);
  // double tap a hand card flips it and leaves the selection alone
  const flipMe = hand(alex).nth(25);
  await expect(flipMe).toHaveClass(/known-down/);
  // aim at its visible strip: the cards on top of it cover the rest
  const fb = (await flipMe.boundingBox())!;
  await alex.mouse.dblclick(fb.x + 3, fb.y + fb.height / 2);
  await expect(flipMe).not.toHaveClass(/known-down/);
  await expect(alex.getByTestId('selection-count')).toHaveText('2 selected');
  await alex.getByRole('button', { name: 'Clear' }).click();
  await expect(alex.getByRole('navigation', { name: 'Panels' })).toBeVisible();
  await ctx.close();
});

test('dropping in place on a phone: into the middle of a column; a quick release lands at the end; piles keep the lens; a zone set to Lens wins; an overlapped column rises; a folded hand opens with its caret', async ({
  browser,
}) => {
  const { ctx, page: dave } = await newPlayer(browser, 'Dave', PHONE);
  await createTable(dave, 'In place', { deck: 'builtin-standard-52' });
  // my own default: In place
  await dave.getByRole('button', { name: 'Table settings' }).click();
  await dave.getByRole('radio', { name: /In place/ }).check();
  await dave.getByRole('dialog').getByRole('button', { name: 'Close', exact: true }).click();
  await expect(dave.getByRole('dialog')).toHaveCount(0);

  await dave.getByRole('button', { name: 'Edit', exact: true }).click();
  await dave.getByRole('button', { name: '+ Add zone' }).click();
  const add = async (name: string, layout: string, drop = 'default', overlap = false) => {
    await dave.locator('#dk-zl').selectOption(layout);
    await dave.locator('#dk-zd').selectOption(drop);
    const box = dave.getByRole('checkbox', { name: /Overlap/ });
    if (layout === 'column' && (await box.isChecked()) !== overlap) await box.click();
    await dave.locator('#dk-zn').fill(name);
    await dave.getByRole('button', { name: 'Add', exact: true }).click();
    await expect(dave.getByTestId('zone-added')).toHaveText(`Added ${name}`);
  };
  await add('Col', 'column');
  await add('Row', 'spread');
  await add('Lensed', 'column', 'lens');
  for (const n of ['O1', 'O2', 'O3']) await add(n, 'column', 'default', true);
  await dave.getByRole('dialog').getByRole('button', { name: 'Done', exact: true }).click();
  await dave.getByRole('button', { name: 'Done', exact: true }).first().click();

  await deal(dave, 14, { justMe: true });
  await expect(hand(dave)).toHaveCount(14);
  const cards = (name: string) => dave.getByTestId(`row-${name}`).locator('[data-h]');
  const zone = (name: string) => dave.getByRole('region', { name, exact: true });
  const caret = dave.getByTestId('place-caret');
  const lens = dave.locator('.dk-lens');
  // quick drops (no hold) land at the end as before
  const quick = async (name: string, n: number) => {
    for (let i = 0; i < n; i++) {
      await zone(name).evaluate((el) => el.scrollIntoView({ block: 'center' }));
      await drag(dave, hand(dave).first(), await center(dave, zone(name)));
      await expect(cards(name)).toHaveCount(i + 1);
    }
  };
  await quick('Col', 3);
  await quick('Row', 2);
  await quick('Lensed', 1);
  await quick('O2', 2);

  // In place into the middle of Col: the caret shows in the column (no lens), the finger slides up between its
  // second and third cards, and the card lands third
  await zone('Col').evaluate((el) => el.scrollIntoView({ block: 'center' }));
  const colBox = (await cards('Col').last().boundingBox())!;
  let moved = await hand(dave).first().getAttribute('aria-label');
  await drag(
    dave,
    hand(dave).first(),
    { x: colBox.x + colBox.width / 2, y: colBox.y + colBox.height - 10 },
    700,
    async () => {
      await expect(caret).toBeVisible();
      await expect(lens).toHaveCount(0);
      const third = (await dave.getByTestId('row-Col').locator('.dk-cslot').nth(2).boundingBox())!;
      await dave.mouse.move(third.x + third.width / 2, third.y + 6, { steps: 6 });
      await expect(dave.getByTestId('loupe')).toBeVisible();
    },
  );
  await expect(cards('Col')).toHaveCount(4);
  await expect(cards('Col').nth(2)).toHaveAttribute('aria-label', moved!);
  await expect(caret).toHaveCount(0);

  // released at once after the hold: the end of Row
  await zone('Row').evaluate((el) => el.scrollIntoView({ block: 'center' }));
  moved = await hand(dave).first().getAttribute('aria-label');
  await drag(dave, hand(dave).first(), await center(dave, zone('Row')), 700, async () => {
    await expect(caret).toBeVisible();
  });
  await expect(cards('Row')).toHaveCount(3);
  await expect(cards('Row').last()).toHaveAttribute('aria-label', moved!);

  // piles keep the lens
  const pile = dave.getByRole('region', { name: 'Standard 52' });
  await pile.evaluate((el) => el.scrollIntoView({ block: 'center' }));
  await drag(dave, hand(dave).first(), await center(dave, pile), 700, async () => {
    await expect(dave.getByLabel('Choose where in Standard 52')).toBeVisible();
    await expect(caret).toHaveCount(0);
  });
  // a column set to Lens opens its lens
  await zone('Lensed').evaluate((el) => el.scrollIntoView({ block: 'center' }));
  await drag(dave, hand(dave).first(), await center(dave, zone('Lensed')), 700, async () => {
    await expect(dave.getByLabel('Choose where in Lensed')).toBeVisible();
    await expect(caret).toHaveCount(0);
  });
  await expect(cards('Lensed')).toHaveCount(2);

  // an overlapped column rises above its neighbours while its caret shows
  await dave.getByTestId('overlap-group').evaluate((el) => el.scrollIntoView({ block: 'center' }));
  const o2 = (await zone('O2').boundingBox())!;
  const o3 = (await zone('O3').boundingBox())!;
  await drag(dave, hand(dave).first(), { x: (o2.x + o3.x) / 2, y: o2.y + 50 }, 700, async () => {
    await expect(caret).toBeVisible();
    await expect(zone('O2')).toHaveClass(/front/);
  });
  await expect(cards('O2')).toHaveCount(3);

  // a folded hand opens while a card is held over it, and shows its caret along the row
  await dave.getByRole('button', { name: 'Collapse your hand' }).click();
  await expect(dave.getByTestId('row-hand')).toHaveCount(0);
  const carriedBack = await cards('Col').last().getAttribute('aria-label');
  await zone('Col').evaluate((el) => el.scrollIntoView({ block: 'center' }));
  await drag(
    dave,
    cards('Col').last(),
    await center(dave, dave.getByRole('region', { name: 'Your hand' })),
    900,
    async () => {
      await expect(dave.getByTestId('row-hand')).toBeVisible();
      await expect(caret).toBeVisible();
    },
  );
  // it folds again after the drop; opened, the card is at the end of the row
  await dave.getByRole('button', { name: 'Open your hand' }).click();
  const left = await cards('Col').count();
  await expect(hand(dave)).toHaveCount(1 + 4 - left);
  await expect(hand(dave).last()).toHaveAttribute('aria-label', carriedBack!);
  await ctx.close();
});

test('drag edges with the header folded (phone): holding over the middle of the header scrolls up to a zone above; the header end opens the area map; the bottom edge scrolls down', async ({
  browser,
}) => {
  const { ctx, page: dave } = await newPlayer(browser, 'Dave', PHONE);
  await createTable(dave, 'Long board', { deck: 'builtin-standard-52' });
  // a long area: rows of spreads below the piles
  await dave.getByRole('button', { name: 'Edit', exact: true }).click();
  await dave.getByRole('button', { name: '+ Add zone' }).click();
  for (const n of ['R1', 'R2', 'R3', 'R4', 'R5', 'R6']) {
    await dave.locator('#dk-zn').fill(n);
    await dave.getByRole('button', { name: 'Add', exact: true }).click();
    await expect(dave.getByTestId('zone-added')).toHaveText(`Added ${n}`);
  }
  await dave.getByRole('dialog').getByRole('button', { name: 'Done', exact: true }).click();
  await dave.getByRole('button', { name: 'Done', exact: true }).first().click();
  await deal(dave, 3, { justMe: true });
  await expect(hand(dave)).toHaveCount(3);
  await dave.getByRole('button', { name: 'Hide players and areas' }).click();
  await expect(dave.getByRole('navigation', { name: 'Areas' })).toHaveCount(0);

  const board = dave.locator('.dk-board');
  const scrollTop = () => board.evaluate((el) => el.scrollTop);
  const toBottom = () => board.evaluate((el) => el.scrollTo(0, el.scrollHeight));
  const head = (await dave.locator('.dk-top').boundingBox())!;
  const discard = dave.getByRole('region', { name: 'Discard' });

  // carried up to the title row, the board scrolls up until Discard shows; the card drops there
  await toBottom();
  await expect.poll(scrollTop).toBeGreaterThan(100);
  const c = await center(dave, hand(dave).first());
  await dave.mouse.move(c.x, c.y);
  await dave.mouse.down();
  await dave.mouse.move(c.x, c.y - 60, { steps: 6 });
  await dave.mouse.move(head.x + head.width / 2, head.y + head.height / 2, { steps: 8 });
  await expect.poll(scrollTop).toBe(0);
  await expect(dave.getByRole('dialog', { name: 'Area map' })).toHaveCount(0);
  await dave.mouse.move(
    ...(Object.values(
      await discard.evaluate((el) => {
        const r = el.getBoundingClientRect();
        return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
      }),
    ) as [number, number]),
    { steps: 8 },
  );
  await dave.mouse.up();
  await expect(dave.getByTestId('pile-Discard').locator('.dk-ct')).toHaveText('1');

  // the right end of the header is the Area map corner
  const c2 = await center(dave, hand(dave).first());
  await dave.mouse.move(c2.x, c2.y);
  await dave.mouse.down();
  await dave.mouse.move(c2.x, c2.y - 60, { steps: 6 });
  const corner = (await dave.locator('.dk-corner').first().boundingBox())!;
  const top = (await dave.locator('.dk-top').boundingBox())!;
  expect(corner.y).toBeLessThanOrEqual(top.y + 1);
  await dave.mouse.move(corner.x + corner.width / 2, top.y + top.height / 2, { steps: 8 });
  await expect(dave.getByRole('dialog', { name: 'Area map' })).toBeVisible();
  await dave.mouse.up();
  await dave.keyboard.press('Escape');

  // the bottom edge still scrolls down
  await board.evaluate((el) => el.scrollTo(0, 0));
  await expect(dave.getByRole('dialog', { name: 'Area map' })).toHaveCount(0);
  const c3 = await center(dave, hand(dave).first());
  await dave.mouse.move(c3.x, c3.y);
  await dave.mouse.down();
  await dave.mouse.move(c3.x, c3.y - 60, { steps: 6 });
  const down = (await dave.locator('.dk-edge.down').boundingBox())!;
  await dave.mouse.move(down.x + down.width / 2, down.y + down.height / 2, { steps: 6 });
  await expect.poll(scrollTop).toBeGreaterThan(100);
  await dave.mouse.up();
  await ctx.close();
});

test('face on arrival on a phone: a Face down pile takes a hand card down; Default plays it up; Turn over plays face down and turns a hidden card up; a Face up spread turns cards up; the zone wins; the carried card shows how it lands', async ({
  browser,
}) => {
  const { ctx, page: dave } = await newPlayer(browser, 'Dave', PHONE);
  await createTable(dave, 'Faces', { deck: 'builtin-standard-52' });
  await dave.getByRole('button', { name: 'Edit', exact: true }).click();
  await dave.getByRole('button', { name: '+ Add zone' }).click();
  const add = async (name: string, layout: string, face: string) => {
    await dave.locator('#dk-zl').selectOption(layout);
    await dave.locator('#dk-zf').selectOption(face);
    await dave.locator('#dk-zn').fill(name);
    await dave.getByRole('button', { name: 'Add', exact: true }).click();
    await expect(dave.getByTestId('zone-added')).toHaveText(`Added ${name}`);
  };
  await add('Crib', 'pile', 'down');
  await add('Waste', 'spread', 'up');
  await add('Col', 'column', 'default');
  await add('Spare', 'pile', 'default');
  await dave.getByRole('dialog').getByRole('button', { name: 'Done', exact: true }).click();
  await dave.getByRole('button', { name: 'Done', exact: true }).first().click();
  await deal(dave, 5, { justMe: true });
  await expect(hand(dave)).toHaveCount(5);
  const zone = (name: string) => dave.getByRole('region', { name, exact: true });
  const cards = (name: string) => dave.getByTestId(`row-${name}`).locator('[data-h]');
  const ghost = dave.getByTestId('drag-top');
  const at = async (name: string) => {
    await zone(name).evaluate((el) => el.scrollIntoView({ block: 'center' }));
    return center(dave, zone(name));
  };

  // a hand card over the Default Discard pile shows its face, over the Face down pile its back; it lands face down there
  const mid = async (name: string) => {
    const b = (await zone(name).boundingBox())!;
    return { x: b.x + b.width / 2, y: b.y + Math.min(b.height / 2, 60) };
  };
  let to = await at('Crib');
  await drag(dave, hand(dave).first(), to, 0, async () => {
    const other = await mid('Discard');
    await dave.mouse.move(other.x, other.y, { steps: 4 });
    await expect(ghost).toHaveAttribute('data-face', 'up');
    const crib = await mid('Crib');
    await dave.mouse.move(crib.x, crib.y, { steps: 4 });
    await expect(ghost).toHaveAttribute('data-face', 'down');
    await expect(ghost.locator('.card')).toHaveClass(/back/);
  });
  await expect(dave.getByTestId('pile-Crib').locator('.dk-ct')).toHaveText('1');
  await expect(dave.getByTestId('pile-Crib').locator('[data-h]')).toHaveAttribute(
    'aria-label',
    'Face-down card',
  );

  // Default: a hand card plays face up
  await drag(dave, hand(dave).first(), await at('Col'));
  await expect(cards('Col')).toHaveCount(1);
  await expect(cards('Col').first()).toHaveAttribute('aria-label', /of/);

  // Turn over (a tap with a second finger) plays a hand card face down on the Default column
  to = await at('Col');
  await drag(dave, hand(dave).first(), to, 0, async () => {
    const b = (await dave.getByRole('button', { name: 'Turn over' }).boundingBox())!;
    await dave.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2);
    await expect(dave.getByRole('button', { name: 'Turn over' })).toHaveAttribute('aria-pressed', 'true');
    await expect(ghost).toHaveAttribute('data-face', 'down');
  });
  await expect(cards('Col')).toHaveCount(2);
  await expect(cards('Col').last()).toHaveAttribute('aria-label', 'Face-down card');

  // turned over again (F with a keyboard), that hidden card lands face up on the Default Spare pile; it showed a Face up mark
  await zone('Col').evaluate((el) => el.scrollIntoView({ block: 'center' }));
  const lc = await center(dave, cards('Col').last());
  await dave.mouse.move(lc.x, lc.y);
  await dave.mouse.down();
  await dave.mouse.move(lc.x + 70, lc.y - 10, { steps: 6 });
  const d = await mid('Spare');
  await dave.mouse.move(d.x, d.y, { steps: 10 });
  await expect(dave.getByRole('button', { name: 'Turn over' })).toHaveAttribute('aria-pressed', 'false');
  await dave.keyboard.press('f');
  await expect(ghost).toHaveAttribute('data-face', 'up');
  await expect(ghost.locator('.dk-upmark')).toHaveText('Face up');
  await dave.mouse.up();
  await expect(dave.getByTestId('pile-Spare').locator('[data-h]')).toHaveAttribute('aria-label', /of/);

  // the Face up spread turns a face-down card up (from the Face down pile)
  await drag(dave, dave.getByTestId('pile-Crib').locator('[data-h]'), await at('Waste'));
  await expect(cards('Waste')).toHaveCount(1);
  await expect(cards('Waste').first()).toHaveAttribute('aria-label', /of/);

  // the zone wins over Turn over
  to = await at('Crib');
  await drag(dave, hand(dave).first(), to, 0, async () => {
    await dave.keyboard.press('f');
    await expect(ghost).toHaveAttribute('data-face', 'down');
  });
  await expect(dave.getByTestId('pile-Crib').locator('[data-h]')).toHaveAttribute(
    'aria-label',
    'Face-down card',
  );

  // Turn over resets with each drag: the next hand card plays face up
  await drag(dave, hand(dave).first(), await at('Col'));
  await expect(cards('Col')).toHaveCount(2);
  await expect(cards('Col').last()).toHaveAttribute('aria-label', /of/);
  await ctx.close();
});

test('a quick drop lands where the finger lifts, even when the last move was reported short of the card (Safari)', async ({
  browser,
}) => {
  const { ctx, page: dave } = await newPlayer(browser, 'Dave', PHONE);
  await createTable(dave, 'Late moves', { deck: 'builtin-standard-52' });
  await deal(dave, 3, { justMe: true });
  await expect(hand(dave)).toHaveCount(3);
  const table = dave.getByTestId('row-Table').locator('[data-h]');
  await drag(dave, hand(dave).first(), await center(dave, dave.getByRole('region', { name: 'Table' })));
  await expect(table).toHaveCount(1);
  // the last move stops over the hand; the finger lifts over Table's card
  const c = await center(dave, hand(dave).first());
  const t = await center(dave, table.first());
  await dave.mouse.move(c.x, c.y);
  await dave.mouse.down();
  await dave.mouse.move(c.x, c.y - 60, { steps: 6 });
  await expect(dave.getByTestId('drag-ghost')).toBeVisible();
  const pid = await dave.evaluate(
    ({ x, y }) =>
      new Promise<number>((res) => {
        // the pointer id the browser gives the mouse
        const once = (e: PointerEvent) => res(e.pointerId);
        document.addEventListener('pointermove', once, { once: true });
        document.dispatchEvent(
          new PointerEvent('pointermove', { clientX: x, clientY: y, pointerId: 1, isPrimary: true }),
        );
      }),
    { x: c.x, y: c.y - 60 },
  );
  await dave.evaluate(
    ({ x, y, pid }) =>
      document.dispatchEvent(
        new PointerEvent('pointerup', { clientX: x, clientY: y, pointerId: pid, isPrimary: true }),
      ),
    { x: t.x, y: t.y, pid },
  );
  await expect(table).toHaveCount(2);
  await dave.mouse.up();
  await ctx.close();
});

test('move-zone-groups: zones picked while editing step, gather, move before a zone and to another area together; one Undo', async ({
  browser,
}) => {
  const { ctx, page: alex } = await newPlayer(browser, 'Alex', PHONE);
  await createTable(alex, 'Zone group table', { deck: 'builtin-standard-52' });
  // a second area to move zones to
  await alex.getByRole('button', { name: 'Map', exact: true }).click();
  await alex.getByRole('button', { name: '+ New area' }).click();
  await alex.locator('#dk-an').fill('Tableau');
  await alex.getByRole('button', { name: 'Add area' }).click();
  await expect(alex.getByText("You're editing Tableau")).toBeVisible();
  await alex.getByRole('button', { name: 'Done', exact: true }).first().click();
  await alex.getByRole('button', { name: 'Main', exact: true }).click();
  await alex.getByRole('button', { name: 'Edit', exact: true }).click();
  await alex.getByRole('button', { name: '+ Add zone' }).click();
  for (const n of ['P1', 'P2', 'P3', 'P4']) {
    await alex.locator('#dk-zn').fill(n);
    await alex.getByRole('button', { name: 'Add', exact: true }).click();
    await expect(alex.getByTestId('zone-added')).toContainText(n);
  }
  await alex.getByRole('dialog').getByRole('button', { name: 'Done', exact: true }).click();

  const order = async () =>
    (
      await alex
        .locator('.dk-zones .dk-zone')
        .evaluateAll((els) => els.map((e) => e.getAttribute('aria-label')))
    ).filter((n) => /^P\d$/.test(n ?? ''));
  const pick = (n: string) => alex.getByRole('region', { name: n, exact: true }).locator('.dk-zh b').click();
  const bar = alex.getByRole('toolbar', { name: 'Zone selection' });
  const count = alex.getByTestId('zone-selection-count');
  // zone-library-groups: on a narrow screen Move to… and Duplicate sit under More…
  const barAction = async (name: string) => {
    if (await bar.getByRole('button', { name }).count()) await bar.getByRole('button', { name }).click();
    else {
      await bar.getByRole('button', { name: 'More…' }).click();
      await alex.getByRole('dialog').getByRole('button', { name }).click();
    }
  };
  await expect.poll(order).toEqual(['P1', 'P2', 'P3', 'P4']);

  // two zones next to each other step earlier together
  await pick('P2');
  await pick('P3');
  await expect(count).toHaveText(/^2 (zones )?selected$/);
  await expect(alex.locator('.dk-zone.zpicked')).toHaveCount(2);
  await bar.getByRole('button', { name: 'Move selected zones earlier' }).click();
  await expect.poll(order).toEqual(['P2', 'P3', 'P1', 'P4']);

  // scattered picks are first gathered (at the last pick, for later)
  await pick('P3');
  await pick('P1');
  await expect(count).toHaveText(/^2 (zones )?selected$/);
  await bar.getByRole('button', { name: 'Move selected zones later' }).click();
  await expect.poll(order).toEqual(['P3', 'P2', 'P1', 'P4']);

  // Move to: before a chosen zone
  await bar.getByRole('button', { name: 'Clear' }).click();
  await expect(bar).toHaveCount(0);
  await pick('P4');
  await pick('P1');
  await barAction('Move to…');
  await alex.getByRole('dialog').getByRole('button', { name: 'Before P3' }).click();
  await expect.poll(order).toEqual(['P1', 'P4', 'P3', 'P2']);

  // one Undo puts them back
  await alex.getByRole('button', { name: 'Undo' }).click();
  await expect.poll(order).toEqual(['P3', 'P2', 'P1', 'P4']);

  // Move to another area: they join its end in order and leave this one; the selection is cleared
  await barAction('Move to…');
  await alex.getByRole('dialog').getByRole('button', { name: 'To Tableau' }).click();
  await expect.poll(order).toEqual(['P3', 'P2']);
  await expect(bar).toHaveCount(0);
  await alex.getByRole('button', { name: 'Done', exact: true }).first().click();
  await alex.getByRole('button', { name: /^Tableau/ }).click();
  await expect.poll(order).toEqual(['P1', 'P4']);
  await ctx.close();
});

test('overlapping-columns in a player row: per-player overlapping columns overlap in each player row', async ({
  browser,
}) => {
  const { ctx, page: dave } = await newPlayer(browser, 'Dave', PHONE);
  await createTable(dave, 'Player overlap table', { deck: 'builtin-standard-52' });
  await dave.getByRole('button', { name: 'Map', exact: true }).click();
  await dave.getByRole('button', { name: '+ New area' }).click();
  await dave.locator('#dk-an').fill('Mine');
  await dave.getByRole('button', { name: 'Add area' }).click();
  await dave.getByRole('button', { name: '+ Add zone' }).click();
  await dave.locator('#dk-zl').selectOption('column');
  await dave.getByText('One per player').click();
  await dave.getByRole('checkbox', { name: /Overlap/ }).check();
  for (const n of ['P1', 'P2', 'P3']) {
    await dave.locator('#dk-zn').fill(n);
    await dave.getByRole('button', { name: 'Add', exact: true }).click();
    await expect(dave.getByTestId('zone-added')).toHaveText(`Added ${n}`);
  }
  await dave.getByRole('dialog').getByRole('button', { name: 'Done', exact: true }).click();
  await dave.getByRole('button', { name: 'Done', exact: true }).first().click();
  const row = dave.getByRole('group', { name: "Dave's zones" });
  const og = row.getByTestId('overlap-group');
  await expect(og).toHaveCount(1);
  await expect(og.locator('.dk-ocol')).toHaveCount(3);
  await expect(og.getByTestId('ohead-P3')).toBeVisible();
  await ctx.close();
});

test('per-area-zone-views: the same per-player zones drawn as zones in one area and by player in another; Show as changes one area only', async ({
  browser,
}) => {
  const { ctx, page: dave } = await newPlayer(browser, 'Dave', PHONE);
  await createTable(dave, 'Views table', { deck: 'builtin-standard-52' });
  await dave.getByRole('button', { name: 'Edit', exact: true }).click();
  await dave.getByRole('button', { name: '+ Add zone' }).click();
  await dave.locator('#dk-zl').selectOption('column');
  await dave.getByText('One per player').click();
  await dave.getByRole('checkbox', { name: /Overlap/ }).check();
  await dave.locator('#dk-zs').selectOption('zones');
  for (const n of ['P1', 'P2', 'P3']) {
    await dave.locator('#dk-zn').fill(n);
    await dave.getByRole('button', { name: 'Add', exact: true }).click();
    await expect(dave.getByTestId('zone-added')).toHaveText(`Added ${n}`);
  }
  await dave.getByRole('dialog').getByRole('button', { name: 'Done', exact: true }).click();
  await dave.getByRole('button', { name: 'Done', exact: true }).first().click();
  // Main: as zones, the three overlap like ordinary columns, titled with their own names
  const og = dave.getByTestId('overlap-group');
  await expect(og).toHaveCount(1);
  await expect(og.locator('.dk-ocol')).toHaveCount(3);
  await expect(og.getByTestId('ohead-P1').locator('b')).toHaveText('P1');
  await expect(dave.locator('.dk-players')).toHaveCount(0);

  // Public shows every player's copies by player
  await dave.getByRole('button', { name: 'Map', exact: true }).click();
  await dave.getByRole('button', { name: '+ New area' }).click();
  await dave.locator('#dk-an').fill('Public');
  await dave.getByRole('button', { name: 'Add area' }).click();
  await dave.getByRole('button', { name: '+ Show zones from other areas' }).click();
  for (const n of ['P1', 'P2', 'P3'])
    await dave
      .getByRole('dialog')
      .locator('label', { hasText: new RegExp(`^${n} `) })
      .click();
  await dave.getByRole('button', { name: 'Show 3 zones here' }).click();
  await dave.getByRole('button', { name: 'Done', exact: true }).first().click();
  await expect(dave.getByRole('region', { name: "Every player's P1, P2, P3" })).toBeVisible();

  // In Main, P1 goes back to by player; Public is unchanged
  await dave.getByRole('button', { name: 'Main', exact: true }).click();
  await dave.getByRole('button', { name: 'Edit', exact: true }).click();
  await dave.getByRole('button', { name: 'Edit P1' }).click();
  await expect(dave.locator('#dk-es')).toHaveValue('zones');
  await dave.locator('#dk-es').selectOption('players');
  await dave.getByRole('button', { name: 'Save', exact: true }).click();
  await dave.getByRole('button', { name: 'Done', exact: true }).first().click();
  await expect(dave.getByRole('region', { name: 'P1, by player' })).toBeVisible();
  await expect(og.locator('.dk-ocol')).toHaveCount(2);
  await dave.getByRole('button', { name: 'Public', exact: true }).click();
  await expect(dave.getByRole('region', { name: "Every player's P1, P2, P3" })).toBeVisible();
  await ctx.close();
});

test('gather-by-deck: with two decks loaded, a pile gathers just one deck', async ({ browser }) => {
  const { ctx, page: dave } = await newPlayer(browser, 'Dave', PHONE);
  await createTable(dave, 'Two decks table', { deck: 'builtin-standard-52' });
  await infoRing(dave, 'Decks');
  await dave.getByLabel('Deck to load').selectOption({ label: 'Standard 52 + Jokers' });
  await dave.getByRole('button', { name: 'Load', exact: true }).click();
  await expect(dave.getByTestId('pile-Standard 52 + Jokers')).toBeVisible();
  await dave.keyboard.press('Escape');
  await expect(dave.getByRole('dialog')).toHaveCount(0);
  await deal(dave, 3, { justMe: true });
  await dave.getByTestId('pile-Standard 52 + Jokers').click();
  await dave.getByRole('button', { name: 'Deal…' }).click();
  await dave.locator('#dk-deal').fill('2');
  await dave.getByRole('button', { name: 'Just me' }).click();
  await dave.getByRole('dialog').getByRole('button', { name: 'Deal', exact: true }).click();
  await expect(hand(dave)).toHaveCount(5);
  // only the Standard 52 cards go back
  await dave.getByTestId('pile-Standard 52').click();
  await expect(dave.getByRole('button', { name: 'Gather Standard 52 + Jokers here' })).toBeVisible();
  await dave.getByRole('button', { name: 'Gather Standard 52 here' }).click();
  await expect(hand(dave)).toHaveCount(2);
  await ctx.close();
});

test('shuffle-animation: a riffle over the shuffled pile for everyone; others see who; reduced motion shows only the name; taps still work', async ({
  browser,
}) => {
  const { ctx: c1, page: dave } = await newPlayer(browser, 'Dave', PHONE);
  const { ctx: c2, page: sally } = await newPlayer(browser, 'Sally', PHONE);
  const { ctx: c3, page: lee } = await newPlayer(browser, 'Lee', { ...PHONE, reducedMotion: 'reduce' });
  await createTable(dave, 'Riffle table', { deck: 'builtin-standard-52' });
  await joinTable(sally, 'Riffle table');
  await joinTable(lee, 'Riffle table');
  await expect(lee.getByTestId('seat-Sally')).toBeVisible();

  await dave.getByTestId('pile-Standard 52').click();
  await dave.getByRole('button', { name: 'Shuffle', exact: true }).click();
  // Dave sees the riffle, not his own name; it is gone within a second
  await expect(dave.getByTestId('riffle')).toBeAttached();
  await expect(dave.getByTestId('riffle').locator('.dk-riffle-card')).toHaveCount(6);
  await expect(dave.getByTestId('anim-actor')).toHaveCount(0);
  await expect(dave.getByTestId('riffle')).toHaveCount(0, { timeout: 1000 });
  // Sally sees it and who shuffled
  await expect(sally.getByTestId('anim-actor')).toHaveText('Dave');
  // Lee, with reduced motion: only the name
  await expect(lee.getByTestId('anim-actor')).toHaveText('Dave');
  await expect(lee.getByTestId('riffle')).toHaveCount(0);

  // a tap on the pile while it riffles still opens its actions
  await dave.getByTestId('pile-Standard 52').click();
  await dave.getByRole('button', { name: 'Shuffle', exact: true }).click();
  await expect(dave.getByTestId('riffle')).toBeAttached();
  await dave.getByTestId('pile-Standard 52').click();
  await expect(dave.getByRole('button', { name: 'Shuffle', exact: true })).toBeVisible();
  await Promise.all([c1.close(), c2.close(), c3.close()]);
});

test('draw-count: a tap draws the count; a hold picks it without drawing; the table default; Use table default', async ({
  browser,
}) => {
  const { ctx: c1, page: dave } = await newPlayer(browser, 'Dave', PHONE);
  const { ctx: c2, page: sam } = await newPlayer(browser, 'Sam', PHONE);
  await createTable(dave, 'Draw table', { deck: 'builtin-standard-52' });
  await joinTable(sam, 'Draw table');
  const pile = (p: Page) => p.getByTestId('pile-Standard 52');
  const drawBtn = (p: Page, n: number) => p.getByRole('button', { name: `Draw ${n} (hold to change)` });

  // a tap draws one by default
  await pile(sam).click();
  await drawBtn(sam, 1).click();
  await expect(hand(sam)).toHaveCount(1);

  // a hold opens the picker; picking 3 sets the count and draws nothing
  await pile(sam).click();
  const b = (await drawBtn(sam, 1).boundingBox())!;
  await sam.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
  await sam.mouse.down();
  await sam.waitForTimeout(700);
  await sam.mouse.up();
  const picker = sam.getByRole('dialog', { name: 'Cards to draw' });
  await expect(picker).toBeVisible();
  await picker.getByRole('button', { name: '3', exact: true }).click();
  await expect(drawBtn(sam, 3)).toBeVisible();
  await expect(hand(sam)).toHaveCount(1);
  await drawBtn(sam, 3).click();
  await expect(hand(sam)).toHaveCount(4);

  // the host's table default applies to players who haven't picked their own
  await dave.getByRole('button', { name: 'Table settings' }).click();
  await dave.locator('#sdrawc').fill('2');
  await dave.keyboard.press('Escape');
  await expect(dave.getByRole('dialog')).toHaveCount(0);
  await pile(dave).click();
  await expect(drawBtn(dave, 2)).toBeVisible();
  // Sam keeps 3 until Use table default; the stepper goes past 5
  await pile(sam).click();
  await expect(drawBtn(sam, 3)).toBeVisible();
  await drawBtn(sam, 3).click({ button: 'right' });
  await expect(picker).toBeVisible();
  await picker.getByRole('button', { name: 'Use table default (2)' }).click();
  await expect(drawBtn(sam, 2)).toBeVisible();
  await drawBtn(sam, 2).click({ button: 'right' });
  for (let i = 0; i < 5; i++) await picker.getByRole('button', { name: 'More' }).click();
  await picker.getByRole('button', { name: 'Set 7' }).click();
  await expect(drawBtn(sam, 7)).toBeVisible();
  await Promise.all([c1.close(), c2.close()]);
});

test('log: plays get a PLAYED tag with a count this turn; turn changes are dividers', async ({ browser }) => {
  const { ctx: c1, page: dave } = await newPlayer(browser, 'Dave', PHONE);
  const { ctx: c2, page: sally } = await newPlayer(browser, 'Sally', PHONE);
  await createTable(dave, 'Log marks table', { deck: 'builtin-standard-52' });
  await joinTable(sally, 'Log marks table');
  await deal(dave, 3);
  await dave.getByTestId('mode-chip').click();
  await dave.getByRole('button', { name: 'Switch' }).click();
  await settle(dave);
  const discard = await center(dave, dave.getByRole('region', { name: 'Discard' }));
  await drag(dave, hand(dave).first(), discard);
  await expect(dave.getByTestId('pile-Discard').locator('.dk-ct')).toHaveText('1');
  await drag(dave, hand(dave).first(), discard);
  await expect(dave.getByTestId('pile-Discard').locator('.dk-ct')).toHaveText('2');
  // hand the turn to Sally by holding her chip
  const chip = await center(dave, dave.getByTestId('seat-Sally'));
  await touchPath(dave, [chip], { holdMs: 750 });
  await dave
    .getByRole('dialog', { name: "Sally's menu" })
    .getByRole('button', { name: "Make it Sally's turn" })
    .click();
  await dave.getByRole('button', { name: 'Make it their turn' }).click();
  await expect(sally.getByTestId('turn-bar')).toHaveText(/your turn/);
  await drag(sally, hand(sally).first(), await center(sally, sally.getByRole('region', { name: 'Discard' })));
  await expect(sally.getByTestId('pile-Discard').locator('.dk-ct')).toHaveText('3');

  await sally.getByRole('button', { name: 'Log', exact: true }).click();
  const log = sally.getByRole('list', { name: 'Table log' });
  const rows = log.locator('li');
  await expect(rows.nth(0)).toContainText('Played');
  await expect(rows.nth(0)).toContainText('Sally played');
  await expect(rows.nth(0)).toContainText('1 this turn');
  await expect(rows.nth(1)).toHaveClass(/turn-divider/);
  await expect(rows.nth(1)).toContainText('Dave gave the turn to Sally');
  await expect(rows.nth(2)).toContainText('Dave played');
  await expect(rows.nth(2)).toContainText('2 this turn');
  await expect(rows.nth(3)).toContainText('1 this turn');
  await expect(rows.nth(4)).toHaveClass(/turn-divider/);
  await Promise.all([c1.close(), c2.close()]);
});

test('turn-order chips: the row reads in turn order from the current player; Next on the chip; folding the header hides them all', async ({
  browser,
}) => {
  const { ctx: c1, page: alex } = await newPlayer(browser, 'Alex', PHONE);
  const { ctx: c2, page: sam } = await newPlayer(browser, 'Sam', PHONE);
  const { ctx: c3, page: kim } = await newPlayer(browser, 'Kim', PHONE);
  await createTable(alex, 'Order table', { deck: 'builtin-standard-52' });
  await joinTable(sam, 'Order table');
  await joinTable(kim, 'Order table');
  const order = (p: Page) =>
    p
      .getByRole('list', { name: 'Players' })
      .locator('[data-chip]')
      .evaluateAll((els) => els.map((e) => e.getAttribute('data-testid')));
  await expect.poll(() => order(kim)).toEqual(['seat-Alex', 'seat-Sam', 'seat-Kim']);
  await kim.getByTestId('mode-chip').click();
  await kim.getByRole('button', { name: 'Switch' }).click();
  // it becomes someone's turn: their chip comes first, the others follow in turn order
  await expect(alex.getByTestId('turn-bar')).toBeVisible();
  const first = await alex.getByTestId('turn-bar').locator('[data-chip]').getAttribute('data-testid');
  const seq = ['seat-Alex', 'seat-Sam', 'seat-Kim'];
  const rot = (who: string) => {
    const i = seq.indexOf(who);
    return [...seq.slice(i), ...seq.slice(0, i)];
  };
  await expect.poll(() => order(sam)).toEqual(rot(first!));
  // the current player taps Next on their chip: the next player moves to the front for everyone
  const pages: Record<string, Page> = { 'seat-Alex': alex, 'seat-Sam': sam, 'seat-Kim': kim };
  const cur = pages[first!];
  await expect(cur.getByTestId('turn-bar')).toHaveText(/your turn/);
  await cur.getByTestId('turn-bar').getByRole('button', { name: 'Next' }).click();
  const second = rot(first!)[1];
  for (const p of [alex, sam, kim]) await expect.poll(() => order(p)).toEqual(rot(second));
  await expect(pages[second].getByTestId('turn-bar')).toHaveText(/your turn/);
  await expect(cur.getByRole('button', { name: 'Next' })).toHaveCount(0);
  // folding the header hides every chip, the current player's too, for the most table space
  const nextUp = pages[second];
  await nextUp.getByRole('button', { name: 'Hide players and areas' }).click();
  await expect(nextUp.getByRole('list', { name: 'Players' })).toHaveCount(0);
  await expect(nextUp.getByTestId('turn-bar')).toHaveCount(0);
  await expect(nextUp.getByRole('navigation', { name: 'Areas' })).toHaveCount(0);
  await Promise.all([c1.close(), c2.close(), c3.close()]);
});

test('log: moves from places other than the hand get a quieter MOVED tag; plays keep PLAYED', async ({
  browser,
}) => {
  const { ctx: c1, page: dave } = await newPlayer(browser, 'Dave', PHONE);
  await createTable(dave, 'Moved tag table', { deck: 'builtin-standard-52' });
  await deal(dave, 1);
  const discard = await center(dave, dave.getByRole('region', { name: 'Discard' }));
  await drag(dave, hand(dave).first(), discard);
  await expect(dave.getByTestId('pile-Discard').locator('.dk-ct')).toHaveText('1');
  await drag(dave, dave.getByTestId('pile-Standard 52').locator('[data-h]'), discard);
  await expect(dave.getByTestId('pile-Discard').locator('.dk-ct')).toHaveText('2');
  await dave.getByRole('button', { name: 'Log', exact: true }).click();
  const rows = dave.getByRole('list', { name: 'Table log' }).locator('li');
  await expect(rows.nth(0)).toContainText('Dave moved');
  await expect(rows.nth(0).locator('.moved-tag')).toHaveText('Moved');
  await expect(rows.nth(0).locator('.played-tag')).toHaveCount(0);
  await expect(rows.nth(1)).toContainText('Dave played');
  await expect(rows.nth(1).locator('.played-tag')).toHaveText('Played');
  await expect(rows.nth(1).locator('.moved-tag')).toHaveCount(0);
  await c1.close();
});

test('a turned card shows turned in the loupe and in full view (phone)', async ({ browser }) => {
  const { ctx, page: dave } = await newPlayer(browser, 'Dave', PHONE);
  await createTable(dave, 'Orientation table', { deck: 'builtin-standard-52' });
  await deal(dave, 3);
  await expect(hand(dave)).toHaveCount(3);
  await settle(dave);
  // select the whole hand and turn it upside down (four eighth turns)
  for (const c of await hand(dave).all()) await c.tap();
  await expect(dave.getByTestId('selection-count')).toHaveText('3 selected');
  const sel = dave.getByRole('toolbar', { name: 'Selection' });
  // selection-bar-pages: Rotate stays on the bar for a second turn
  await more(dave, 'Rotate');
  await expect(sel.getByRole('button', { name: 'Rotate' })).toBeVisible();
  await expect(hand(dave).first().getByTestId('card-turn')).toHaveAttribute('data-rot', '1');
  for (let i = 0; i < 3; i++) await sel.getByRole('button', { name: 'Rotate' }).click();
  await expect(hand(dave).first().getByTestId('card-turn')).toHaveAttribute('data-rot', '4');
  await expect(dave.getByTestId('selection-count')).toHaveText('3 selected');
  await sel.getByRole('button', { name: 'Clear' }).click();
  await settle(dave);
  // scrub along the hand: the loupe shows the card upside down, at full size
  const row = (await dave.getByTestId('row-hand').boundingBox())!;
  const y = row.y + row.height / 2;
  const scrub = async () =>
    touchPath(dave, line({ x: row.x + 20, y }, { x: row.x + 60, y }, 8), { release: false });
  const loupe = dave.getByTestId('loupe');
  let cdp = await scrub();
  await expect(loupe).toBeVisible();
  await expect(loupe.getByTestId('card-turn')).toHaveAttribute('data-rot', '4');
  await expect(loupe.getByTestId('card-turn')).toHaveAttribute('style', /rotate\(180deg\) scale\(1\)/);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await expect(loupe).toHaveCount(0);
  // full view: the whole card and the details thumbnail are upside down too
  const c = await center(dave, hand(dave).first());
  await touchPath(dave, [c], { holdMs: 750 });
  const fv = dave.getByRole('dialog', { name: 'Card full view' });
  await expect(fv).toBeVisible();
  await expect(dave.getByTestId('card-full').getByTestId('card-turn')).toHaveAttribute('data-rot', '4');
  await fv.getByRole('button', { name: 'Details', exact: true }).click();
  await expect(
    fv.getByRole('button', { name: 'Show the whole card' }).getByTestId('card-turn'),
  ).toHaveAttribute('data-rot', '4');
  await dave.getByRole('button', { name: 'Close full view' }).click();
  // a quarter turn: the loupe shows it sideways, scaled to fit the box an upright card uses
  for (const h of await hand(dave).all()) await h.tap();
  await more(dave, 'Rotate');
  await expect(hand(dave).first().getByTestId('card-turn')).toHaveAttribute('data-rot', '5');
  await sel.getByRole('button', { name: 'Rotate' }).click();
  await expect(hand(dave).first().getByTestId('card-turn')).toHaveAttribute('data-rot', '6');
  await sel.getByRole('button', { name: 'Clear' }).click();
  await settle(dave);
  cdp = await scrub();
  await expect(loupe.getByTestId('card-turn')).toHaveAttribute(
    'style',
    /rotate\(270deg\) scale\(0\.714\d*\)/,
  );
  const lb = (await loupe.boundingBox())!;
  const tb = (await loupe.getByTestId('card-turn').boundingBox())!;
  expect(tb.x).toBeGreaterThanOrEqual(lb.x - 1);
  expect(tb.x + tb.width).toBeLessThanOrEqual(lb.x + lb.width + 1);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  // rotate-eighth-turns: two more taps bring the cards round to upright (eight positions in all)
  for (const h of await hand(dave).all()) await h.tap();
  await more(dave, 'Rotate');
  await expect(hand(dave).first().getByTestId('card-turn')).toHaveAttribute('data-rot', '7');
  await sel.getByRole('button', { name: 'Rotate' }).click();
  await expect(hand(dave).first().getByTestId('card-turn')).toHaveCount(0);
  await ctx.close();
});

test('hands-dock: viewing a side docks that hand on the left beside mine; focus moves in place; drops between panes; Back; a spectator', async ({
  browser,
}) => {
  const { ctx: c1, page: dave } = await newPlayer(browser, 'Dave', PHONE);
  const { ctx: c2, page: sam } = await newPlayer(browser, 'Sam', PHONE);
  const { ctx: c3, page: kim } = await newPlayer(browser, 'Kim', PHONE);
  await createTable(dave, 'Dock table', { deck: 'builtin-standard-52' });
  await joinTable(sam, 'Dock table');
  await deal(dave, 4);
  await expect(hand(dave)).toHaveCount(4);
  await dave.getByTestId('seat-Sam').click();
  const dock = dave.getByRole('region', { name: 'Hands' });
  const theirs = dock.getByRole('region', { name: "Sam's hand" });
  const mine = dock.getByRole('region', { name: 'Your hand' });
  const width = async (l: typeof mine) => (await l.boundingBox())!.width;
  const x = async (l: typeof mine) => (await l.boundingBox())!.x;
  // Sam's hand is in the dock, focused and on the left; none on the board
  await expect(dock.getByText('Viewing Sam')).toBeVisible();
  await expect(dave.locator('.dk-board').getByRole('region', { name: "Sam's hand" })).toHaveCount(0);
  await expect(theirs.locator('[data-h]')).toHaveCount(4);
  await expect(theirs).toHaveClass(/focus/);
  await expect(mine).toHaveClass(/narrow/);
  expect(await x(theirs)).toBeLessThan(await x(mine));
  await expect.poll(async () => (await width(theirs)) > 1.8 * (await width(mine))).toBe(true);
  // a tap on my narrow pane widens it in place; Sam's stays on the left; tapping a narrow card does not select it
  await mine.locator('.dk-pcap').click();
  await expect(mine).toHaveClass(/focus/);
  await expect.poll(async () => (await width(mine)) > 1.8 * (await width(theirs))).toBe(true);
  expect(await x(theirs)).toBeLessThan(await x(mine));
  const tc = (await theirs.locator('.dk-row').boundingBox())!;
  await dave.mouse.click(tc.x + 12, tc.y + tc.height / 2);
  await expect(theirs).toHaveClass(/focus/);
  await expect(dave.getByTestId('selection-count')).toHaveCount(0);
  // drag a card from my narrow pane onto Sam's: it goes to the end of his hand
  await drag(dave, mine.locator('[data-h]').first(), await center(dave, theirs));
  await expect(theirs.locator('[data-h]')).toHaveCount(5);
  await expect(mine.locator('[data-h]')).toHaveCount(3);
  await expect(sam.getByTestId('seat-Sam')).toContainText('5');
  // hold a card over my narrow pane: it widens, then the lens opens
  await drag(dave, theirs.locator('[data-h]').first(), await center(dave, mine), 1300, async () => {
    await expect(mine).toHaveClass(/focus/);
    await expect(dave.getByLabel(/Choose where in/)).toBeVisible();
  });
  await expect(mine.locator('[data-h]')).toHaveCount(4);
  // Show and Hide are in the dock
  await dock.getByRole('button', { name: 'Show', exact: true }).click();
  await expect(sam.getByText('Dave is viewing your hand')).toBeVisible();
  await dock.getByRole('button', { name: 'Hide', exact: true }).click();
  await expect(sam.getByText('Dave is viewing your hand')).toHaveCount(0);
  // Back returns to one full-width hand
  await dock.getByRole('button', { name: 'Back to your view' }).click();
  await expect(dave.getByRole('region', { name: 'Hands' })).toHaveCount(0);
  await expect(dave.getByRole('region', { name: 'Your hand' })).toBeVisible();
  // a spectator sees only the viewed player's hand, full width
  await joinTable(kim, 'Dock table', { spectate: true });
  const kd = kim.getByRole('region', { name: 'Hands' });
  await expect(kd.getByRole('region')).toHaveCount(1);
  await expect(
    kd
      .getByRole('region', { name: /'s hand$/ })
      .locator('[data-h]')
      .first(),
  ).toHaveAttribute('aria-label', 'Face-down card');
  await expect(kim.getByRole('region', { name: 'Your hand' })).toHaveCount(0);
  await closeAll(c1, c2, c3);
});

test('reactions: the hand header button sends one; others see a bubble from the chip (or at the top) and a room-chat line', async ({
  browser,
}) => {
  const { ctx: c1, page: dave } = await newPlayer(browser, 'Dave', PHONE);
  const { ctx: c2, page: sam } = await newPlayer(browser, 'Sam', PHONE);
  const { ctx: c3, page: kim } = await newPlayer(browser, 'Kim', PHONE);
  await createTable(dave, 'Reaction table', { deck: 'builtin-standard-52' });
  await joinTable(sam, 'Reaction table');
  await joinTable(kim, 'Reaction table', { spectate: true });
  // a spectator has no hand, so no reaction button
  await expect(kim.getByRole('button', { name: 'React' })).toHaveCount(0);
  // Sam opens the tray from his hand header and taps a reaction: the tray closes
  const dock = sam.getByRole('region', { name: 'Your hand' });
  await dock.getByRole('button', { name: 'React' }).click();
  const tray = sam.getByRole('menu', { name: 'Reactions' });
  await expect(tray.getByRole('menuitem')).toHaveCount(12);
  await tray.getByRole('menuitem', { name: /Wow! Great play/ }).click();
  await expect(tray).toHaveCount(0);
  // Dave sees a bubble under Sam's chip, and the room-chat line
  const bubble = dave.getByTestId('reaction');
  await expect(bubble).toHaveText(/Wow! Great play/);
  await expect(bubble).toHaveClass(/chip/);
  const chip = (await dave.getByTestId('seat-Sam').boundingBox())!;
  const bb = (await bubble.boundingBox())!;
  expect(bb.y).toBeGreaterThanOrEqual(chip.y + chip.height - 2);
  await expect(bubble).toHaveCount(0, { timeout: 5000 });
  await dave.getByRole('navigation', { name: 'Panels' }).getByRole('button', { name: /^Room/ }).click();
  await expect(dave.getByRole('region', { name: 'room panel' })).toContainText('Wow! Great play');
  await dave.getByRole('button', { name: 'Close panel' }).click();
  // with Dave's chips folded away, the bubble shows at the top naming Sam
  await dave.getByRole('button', { name: 'Hide players and areas' }).click();
  await dock.getByRole('button', { name: 'React' }).click();
  await tray.getByRole('menuitem', { name: /Good game/ }).click();
  await expect(bubble).toHaveText(/Sam: Good game/);
  await expect(bubble).toHaveClass(/top/);
  // Escape closes the tray without sending
  await dock.getByRole('button', { name: 'React' }).click();
  await expect(tray).toBeVisible();
  await sam.keyboard.press('Escape');
  await expect(tray).toHaveCount(0);
  await Promise.all([c1.close(), c2.close(), c3.close()]);
});

test('switch per player: a shared zone with a card becomes one per player (card in the editor’s copy), then shared again', async ({
  browser,
}) => {
  const { ctx: c1, page: dave } = await newPlayer(browser, 'Dave');
  const { ctx: c2, page: sam } = await newPlayer(browser, 'Sam');
  await createTable(dave, 'Switch table', { deck: 'builtin-standard-52' });
  await joinTable(sam, 'Switch table');
  const areas = dave.getByRole('navigation', { name: 'Areas' });
  await areas.getByRole('button', { name: 'Edit', exact: true }).click();
  await dave.getByRole('button', { name: '+ Add zone' }).click();
  await dave.locator('#dk-zn').fill('Character');
  await dave.getByRole('button', { name: 'Add', exact: true }).click();
  await expect(dave.getByTestId('zone-added')).toHaveText('Added Character');
  await dave.getByRole('dialog').getByRole('button', { name: 'Done', exact: true }).click();
  await dave.getByRole('button', { name: 'Done', exact: true }).first().click();
  await deal(dave, 1, { justMe: true });
  await drag(dave, hand(dave).first(), await center(dave, dave.getByRole('region', { name: 'Character' })));
  await expect(dave.getByRole('region', { name: 'Character' }).locator('[data-h]')).toHaveCount(1);

  // make it one per player, showing every player's copy as zones
  await areas.getByRole('button', { name: 'Edit', exact: true }).click();
  await dave.getByRole('button', { name: 'Edit Character' }).click();
  await dave.getByRole('dialog').getByText('One per player').click();
  await expect(dave.getByTestId('switch-note')).toHaveText('Its cards go to your own copy.');
  await dave.locator('#dk-ec').selectOption('all');
  await dave.locator('#dk-eas').selectOption('zones');
  await dave.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(sam.getByText('Dave made Character one per player')).toBeVisible();
  await expect(dave.getByRole('region', { name: "Dave's Character" }).locator('[data-h]')).toHaveCount(1);
  await expect(dave.getByRole('region', { name: "Sam's Character" })).toBeVisible();
  await expect(dave.getByRole('region', { name: "Sam's Character" }).locator('[data-h]')).toHaveCount(0);

  // and shared again: the cards are gathered into one Character
  await dave
    .getByRole('button', { name: /^Edit .*Character/ })
    .first()
    .click();
  await dave.getByRole('dialog').getByText('One per player').click();
  await expect(dave.getByTestId('switch-note')).toContainText('gathered into one zone');
  await dave.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(sam.getByText('Dave made Character shared')).toBeVisible();
  await expect(dave.getByRole('region', { name: 'Character' }).locator('[data-h]')).toHaveCount(1);
  await expect(dave.getByRole('region', { name: "Sam's Character" })).toHaveCount(0);
  await Promise.all([c1.close(), c2.close()]);
});

test('out-of-turn play: Relaxed lets anyone play onto the Table and others see who played it; Strict refuses moves out of turn', async ({
  browser,
}) => {
  const { ctx: c1, page: alex } = await newPlayer(browser, 'Alex');
  const { ctx: c2, page: sam } = await newPlayer(browser, 'Sam');
  await createTable(alex, 'Spell table', { deck: 'builtin-standard-52' });
  await joinTable(sam, 'Spell table');
  await alex.getByTestId('mode-chip').click();
  await alex.getByRole('button', { name: 'Switch' }).click();
  await expect(alex.getByTestId('turn-bar')).toHaveText(/your turn/);
  await deal(alex, 2);
  await expect(hand(sam)).toHaveCount(2);

  // Sam plays a rebuff onto the Table on Alex's turn
  await drag(sam, hand(sam).first(), await center(sam, sam.getByRole('region', { name: 'Table' })));
  await expect(sam.getByTestId('row-Table').locator('[data-h]')).toHaveCount(1);
  await expect(hand(sam)).toHaveCount(1);
  await expect(alex.getByTestId('turn-bar')).toHaveText(/your turn/);
  await expect(alex.getByTestId('row-Table').getByTestId('mover')).toHaveText('S');
  await expect(sam.getByTestId('row-Table').getByTestId('mover')).toHaveCount(0);

  // fading-player-markers: the marker clears after 5 s; full view still shows it
  await expect(alex.getByTestId('row-Table').getByTestId('mover')).toHaveCount(0, { timeout: 7000 });
  await settle(alex);
  await touchPath(alex, [await center(alex, alex.getByTestId('row-Table').locator('[data-h]').first())], {
    holdMs: 750,
  });
  const fv = alex.getByRole('dialog', { name: 'Card full view' });
  await expect(fv.getByTestId('mover').first()).toHaveText('S');
  await alex.getByRole('button', { name: 'Close full view' }).click();
  // Info: a tap on Leave table asks first; a press and slide opens the ring, where Show markers brings them all back
  await alex.getByRole('button', { name: 'Info', exact: true }).click();
  const leave = alex.getByRole('button', { name: 'Leave table' });
  alex.once('dialog', (d) => d.dismiss());
  await leave.click();
  await expect(leave).toBeVisible();
  const lb = (await leave.boundingBox())!;
  await alex.mouse.move(lb.x + lb.width / 2, lb.y + lb.height / 2);
  await alex.mouse.down();
  await alex.mouse.move(lb.x + lb.width / 2, lb.y + lb.height / 2 - 30, { steps: 4 });
  await alex.mouse.up();
  const ring = alex.getByRole('menu', { name: 'Table actions' });
  await expect(ring.getByRole('menuitem')).toHaveText(['Leave table', 'Decks', 'Settings', 'Show markers']);
  await ring.getByRole('menuitem', { name: 'Show markers' }).click();
  await expect(ring.getByRole('menuitem', { name: 'Hide markers' })).toBeVisible();
  await alex.mouse.click(4, 4);
  await expect(alex.getByTestId('row-Table').getByTestId('mover')).toHaveText('S');
  // remembered on this device
  await alex.reload();
  await expect(alex.getByTestId('row-Table').getByTestId('mover')).toHaveText('S');

  // the host makes turns Strict: Sam's next play is refused
  await alex.getByRole('button', { name: 'Table settings' }).click();
  await alex.locator('#sturnr').selectOption('strict');
  await alex.getByRole('dialog').getByRole('button', { name: 'Close', exact: true }).click();
  await expect(sam.getByText('Alex made turns strict')).toBeVisible();
  await drag(sam, hand(sam).first(), await center(sam, sam.getByRole('region', { name: 'Table' })));
  await sam.waitForTimeout(500);
  await expect(hand(sam)).toHaveCount(1);
  await expect(alex.getByTestId('row-Table').locator('[data-h]')).toHaveCount(1);
  await Promise.all([c1.close(), c2.close()]);
});

test('move animations: another player’s play flies in from their chip with their name and a glow; a move into another area flies to its tab; my own drop does not fly again; reduced motion shows only the name and glow', async ({
  browser,
}) => {
  const { ctx: c1, page: dave } = await newPlayer(browser, 'Dave');
  const { ctx: c2, page: sam } = await newPlayer(browser, 'Sam');
  await createTable(dave, 'Flight table', { deck: 'builtin-standard-52' });
  await joinTable(sam, 'Flight table');
  // a second area with a Heroes zone
  await dave.getByRole('button', { name: 'Map', exact: true }).click();
  await dave.getByRole('button', { name: '+ New area' }).click();
  await dave.locator('#dk-an').fill('Characters');
  await dave.getByRole('button', { name: 'Add area' }).click();
  await dave.getByRole('button', { name: '+ Add zone' }).click();
  await dave.locator('#dk-zn').fill('Heroes');
  await dave.getByRole('button', { name: 'Add', exact: true }).click();
  await expect(dave.getByTestId('zone-added')).toContainText('Added');
  await dave.getByRole('dialog').getByRole('button', { name: 'Done', exact: true }).click();
  await dave.getByRole('button', { name: 'Done', exact: true }).first().click();
  await dave.getByRole('button', { name: 'Main', exact: true }).click();
  await deal(dave, 4);
  await expect(hand(sam)).toHaveCount(4);
  await expect(hand(dave)).toHaveCount(4);
  await dave.waitForTimeout(1200);
  // which cards on Dave's board are flying (a translate animation running)
  const flying = (p: Page, sel: string) =>
    p.evaluate(
      (s) =>
        [...document.querySelectorAll(s)].filter((el) =>
          el
            .getAnimations()
            .some((a) => (a.effect as KeyframeEffect).getKeyframes().some((k) => 'translate' in k)),
        ).length,
      sel,
    );

  // Sam plays from his hand onto the Table: Dave sees it fly in, Sam's name, the glow
  const table = dave.getByTestId('row-Table');
  await drag(sam, hand(sam).first(), await center(sam, sam.getByRole('region', { name: 'Table' })));
  await expect(dave.getByTestId('move-tag')).toHaveText('Sam');
  await expect(dave.locator('[data-z][data-glow="move"]')).toHaveCount(1);
  // fading-player-markers: where it came from (Sam's hand, so his chip) glows too
  await expect(dave.locator('[data-seat][data-glow="move"]')).toHaveCount(1);
  expect(await flying(dave, '[data-testid="row-Table"] [data-h]')).toBe(1);
  await expect(table.locator('[data-h]')).toHaveCount(1);
  // Sam's own board shows no tag or glow
  await expect(sam.getByTestId('move-tag')).toHaveCount(0);
  await dave.waitForTimeout(1500);

  // Sam plays into Characters while Dave stays on Main: a card flies to the Characters tab, which glows
  await sam.getByRole('button', { name: 'Characters', exact: true }).click();
  await drag(sam, hand(sam).first(), await center(sam, sam.getByRole('region', { name: 'Heroes' })));
  await expect(dave.getByTestId('flight')).toHaveCount(1);
  await expect(dave.locator('[data-area][data-glow="move"]')).toHaveCount(1);
  await dave.waitForTimeout(1500);

  // Dave's own drop lands where he dropped it: no flight, no tag
  await drag(dave, hand(dave).first(), await center(dave, dave.getByRole('region', { name: 'Table' })));
  await expect(table.locator('[data-h]')).toHaveCount(2);
  await dave.waitForTimeout(100);
  expect(await flying(dave, '[data-testid="row-Table"] [data-h]')).toBe(0);
  await expect(dave.getByTestId('move-tag')).toHaveCount(0);
  await expect(dave.getByTestId('flight')).toHaveCount(0);

  // reduced motion: Sam's name and the glow, nothing flies
  await dave.emulateMedia({ reducedMotion: 'reduce' });
  await sam.getByRole('button', { name: 'Main', exact: true }).click();
  await drag(sam, hand(sam).first(), await center(sam, sam.getByRole('region', { name: 'Table' })));
  await expect(dave.getByTestId('move-tag')).toHaveText('Sam');
  await expect(dave.locator('[data-z][data-glow="move"]')).toHaveCount(1);
  expect(await flying(dave, '[data-testid="row-Table"] [data-h]')).toBe(0);
  await Promise.all([c1.close(), c2.close()]);
});

test('point out overlapped columns on a phone: a tap on a header brings the column to the front, a second tap opens its sheet with Point out and Sam sees it pulse; a slide along the headers still scrubs', async ({
  browser,
}) => {
  const { ctx: c1, page: dave } = await newPlayer(browser, 'Dave', PHONE);
  const { ctx: c2, page: sam } = await newPlayer(browser, 'Sam');
  await createTable(dave, 'Point columns', { deck: 'builtin-standard-52' });
  await joinTable(sam, 'Point columns');
  await dave.getByRole('button', { name: 'Edit', exact: true }).click();
  await dave.getByRole('button', { name: '+ Add zone' }).click();
  await dave.locator('#dk-zl').selectOption('column');
  await dave.getByText('Overlap with neighbouring columns').click();
  for (const n of ['P1', 'P2', 'P3', 'P4', 'P5']) {
    await dave.locator('#dk-zn').fill(n);
    await dave.getByRole('button', { name: 'Add', exact: true }).click();
    await expect(dave.getByTestId('zone-added')).toHaveText(`Added ${n}`);
  }
  await dave.getByRole('dialog').getByRole('button', { name: 'Done', exact: true }).click();
  await dave.getByRole('button', { name: 'Done', exact: true }).first().click();
  await dave.getByTestId('overlap-group').scrollIntoViewIfNeeded();
  await settle(dave);
  const head = dave.getByTestId('ohead-P3');
  const tap = async () => {
    const b = (await head.boundingBox())!;
    await touchPath(dave, [{ x: b.x + 8, y: b.y + b.height / 2 }]);
  };
  const p3 = dave.getByRole('region', { name: 'P3', exact: true });

  // first tap: P3 comes to the front, no menu yet
  await tap();
  await expect(p3).toHaveClass(/\bfront\b/);
  await expect(dave.getByRole('dialog')).toHaveCount(0);
  // second tap: its actions sheet; Point out pulses P3 for Sam
  await tap();
  await expect(dave.getByRole('dialog').getByRole('button', { name: 'Point out' })).toBeVisible();
  await dave.getByRole('dialog').getByRole('button', { name: 'Point out' }).click();
  await expect(dave.getByRole('dialog')).toHaveCount(0);
  await expect(sam.locator('[data-z][data-point]')).toHaveAttribute('aria-label', 'P3');
  await expect(sam.getByTestId('point-tag')).toHaveText('Dave');

  // a slide along the headers still scrubs: it picks columns and opens no menu
  const a = (await dave.getByTestId('ohead-P1').boundingBox())!;
  const e = (await dave.getByTestId('ohead-P5').boundingBox())!;
  const y = a.y + a.height / 2;
  const cdp = await touchPath(dave, line({ x: a.x + 6, y }, { x: e.x + 6, y }, 10), { release: false });
  await expect(dave.getByTestId('ohead-P5')).toHaveClass(/\bpick\b/);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await expect(dave.getByRole('dialog')).toHaveCount(0);
  await closeAll(c1, c2);
});

test('point out: a selected card pulses for everyone with my name; Point out on a pile and a zone header; a card in another area pulses its tab; my hand card pulses for whoever views my side and my chip for the rest', async ({
  browser,
}) => {
  const { ctx: c1, page: dave } = await newPlayer(browser, 'Dave');
  const { ctx: c2, page: sam } = await newPlayer(browser, 'Sam');
  const { ctx: c3, page: kim } = await newPlayer(browser, 'Kim');
  await createTable(dave, 'Point table', { deck: 'builtin-standard-52' });
  await joinTable(sam, 'Point table');
  await joinTable(kim, 'Point table');
  await deal(dave, 5);
  await expect(hand(dave)).toHaveCount(5);
  await drag(dave, hand(dave).first(), await center(dave, dave.getByRole('region', { name: 'Table' })));
  await expect(sam.getByTestId('row-Table').locator('[data-h]')).toHaveCount(1);
  await dave.waitForTimeout(1200);

  // a card on the Table
  await dave.getByTestId('row-Table').locator('[data-h]').first().click();
  await dave.getByRole('toolbar', { name: 'Selection' }).getByRole('button', { name: 'Point' }).click();
  await expect(dave.getByTestId('selection-count')).toHaveText('1 selected');
  await dave.getByRole('button', { name: 'Clear' }).click();
  await expect(sam.getByTestId('row-Table').locator('[data-h][data-point]')).toHaveCount(1);
  await expect(sam.getByTestId('point-tag')).toHaveText('Dave');
  await expect(kim.getByTestId('row-Table').locator('[data-h][data-point]')).toHaveCount(1);
  await dave.waitForTimeout(1100);

  // a pile, from its sheet; a zone, from the sheet its header opens
  await dave.getByTestId('pile-Standard 52').click();
  await dave.getByRole('button', { name: 'Point out' }).click();
  await expect(sam.locator('[data-z][data-point]')).toHaveAttribute('aria-label', /Standard 52/);
  await dave.waitForTimeout(1100);
  await dave.getByRole('region', { name: 'Table' }).locator('.dk-zh b').click();
  await dave.getByRole('dialog').getByRole('button', { name: 'Point out' }).click();
  await expect(dave.getByRole('dialog')).toHaveCount(0);
  await expect(sam.locator('[data-z][data-point]')).toHaveAttribute('aria-label', 'Table');
  await dave.waitForTimeout(1100);

  // the third card of my hand: Sam views my side and sees its back pulse; Kim sees my chip pulse
  await sam.getByTestId('seat-Dave').click();
  const backs = sam.getByTestId('row-other-hand').locator('[data-h]');
  await expect(backs).toHaveCount(4);
  await hand(dave).nth(2).click();
  await dave.getByRole('toolbar', { name: 'Selection' }).getByRole('button', { name: 'Point' }).click();
  await expect(backs.nth(2)).toHaveAttribute('data-point', '');
  await dave.getByRole('button', { name: 'Clear' }).click();
  await expect(sam.getByTestId('row-other-hand').locator('[data-point]')).toHaveCount(1);
  await expect(kim.getByTestId('seat-Dave')).toHaveAttribute('data-point', '');
  await expect(kim.getByText('Dave points at a card in their hand')).toBeVisible();
  await dave.waitForTimeout(1100);

  // a card in another area: Kim, on Main, sees the Public tab pulse with a note
  await dave.getByRole('button', { name: 'Map', exact: true }).click();
  await dave.getByRole('button', { name: '+ New area' }).click();
  await dave.locator('#dk-an').fill('Public');
  await dave.getByRole('button', { name: 'Add area' }).click();
  await dave.getByRole('button', { name: '+ Add zone' }).click();
  await dave.locator('#dk-zn').fill('Pool');
  await dave.getByRole('button', { name: 'Add', exact: true }).click();
  await expect(dave.getByTestId('zone-added')).toContainText('Added');
  await dave.getByRole('dialog').getByRole('button', { name: 'Done', exact: true }).click();
  await dave.getByRole('button', { name: 'Done', exact: true }).first().click();
  await drag(dave, hand(dave).first(), await center(dave, dave.getByRole('region', { name: 'Pool' })));
  await expect(dave.getByTestId('row-Pool').locator('[data-h]')).toHaveCount(1);
  await dave.getByTestId('row-Pool').locator('[data-h]').first().click();
  await dave.getByRole('toolbar', { name: 'Selection' }).getByRole('button', { name: 'Point' }).click();
  await expect(kim.locator('[data-area][data-point]')).toHaveText('Public');
  await expect(kim.getByText('Dave points at a card in Public')).toBeVisible();
  await Promise.all([c1.close(), c2.close(), c3.close()]);
});

test('text zones: write a reminder that everyone sees, with a glow and a log line; cards do not land on it; one per player, edited by another player', async ({
  browser,
}) => {
  const { ctx: c1, page: dave } = await newPlayer(browser, 'Dave');
  const { ctx: c2, page: sam } = await newPlayer(browser, 'Sam');
  await createTable(dave, 'Text table', { deck: 'builtin-standard-52' });
  await joinTable(sam, 'Text table');
  const addText = async (name: string, perPlayer = false) => {
    await dave.getByRole('button', { name: '+ Add zone' }).click();
    await dave.locator('#dk-zn').fill(name);
    await dave.locator('#dk-zl').selectOption('text');
    if (perPlayer) await dave.getByLabel(/One\s+per player/).check();
    await dave.getByRole('button', { name: 'Add', exact: true }).click();
    await expect(dave.getByTestId('zone-added')).toContainText('Added');
    await dave.getByRole('dialog').getByRole('button', { name: 'Done', exact: true }).click();
  };
  await dave.getByRole('button', { name: 'Edit', exact: true }).click();
  await addText('Conditions');
  await addText('Status', true);
  await dave.getByRole('button', { name: 'Done', exact: true }).first().click();

  // empty: a tap opens the editor
  await expect(dave.getByTestId('text-Conditions')).toHaveText('Hold to write…');
  await dave.getByTestId('text-Conditions').click();
  await dave.getByLabel('Text of Conditions').fill('Dark Arts active');
  await expect(dave.getByTestId('text-count')).toHaveText('16/500');
  await dave.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(sam.getByTestId('text-Conditions')).toHaveText('Dark Arts active');
  await expect(sam.locator('[data-z][data-glow="move"]')).toHaveAttribute('aria-label', 'Conditions');
  await expect(sam.getByTestId('text-tag')).toHaveText('Dave');
  await sam.getByRole('button', { name: 'Log', exact: true }).click();
  await expect(
    sam.getByRole('region', { name: 'log panel' }).getByText('Dave changed Conditions: Dark Arts active'),
  ).toBeVisible();
  await sam.getByRole('button', { name: 'Close panel' }).click();

  // a card dropped on it goes back
  await deal(dave, 2, { justMe: true });
  await expect(hand(dave)).toHaveCount(2);
  await drag(dave, hand(dave).first(), await center(dave, dave.getByTestId('text-Conditions')));
  await dave.waitForTimeout(400);
  await expect(hand(dave)).toHaveCount(2);

  // one per player: Sam, viewing Dave's side, holds Dave's Status and writes on it
  await sam.getByTestId('seat-Dave').click();
  await expect(sam.getByTestId('text-Status')).toHaveText('Hold to write…');
  const at = await center(sam, sam.getByTestId('text-Status'));
  await sam.mouse.move(at.x, at.y);
  await sam.mouse.down();
  await expect(sam.getByLabel(/Text of .*Status/)).toBeVisible();
  await sam.mouse.up();
  await sam.getByLabel(/Text of .*Status/).fill('Stunned');
  await sam.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(dave.getByTestId('text-Status')).toHaveText('Stunned');
  await expect(dave.getByTestId('text-tag')).toHaveText('Sam');
  // Sam's own copy is unchanged
  await sam.getByTestId('seat-Sam').click();
  await expect(sam.getByTestId('text-Status')).toHaveText('Hold to write…');
  await Promise.all([c1.close(), c2.close()]);
});

test('selection bar pages on a phone: one line; More… pages through every action and goes round; nothing covers the hand; a wide screen shows all without More…', async ({
  browser,
}) => {
  const { ctx, page: dave } = await newPlayer(browser, 'Dave', PHONE);
  await createTable(dave, 'Bar table', { deck: 'builtin-standard-52' });
  await deal(dave, 5, { justMe: true });
  await expect(hand(dave)).toHaveCount(5);
  await settle(dave);
  await hand(dave).nth(1).tap();
  await expect(dave.getByTestId('selection-count')).toHaveText('1 selected');
  const bar = dave.getByRole('toolbar', { name: 'Selection' });
  const width = dave.viewportSize()!.width;
  const oneLine = async () => {
    expect(await bar.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
    for (const b of await bar.getByRole('button').all()) {
      const r = (await b.boundingBox())!;
      expect(r.x + r.width).toBeLessThanOrEqual(width);
    }
  };
  const more = bar.getByRole('button', { name: 'More…' });
  await expect(more).toHaveAttribute('aria-label', /page 1 of \d/);
  const pages = Number((await more.getAttribute('aria-label'))!.match(/of (\d+)/)![1]);
  expect(pages).toBeGreaterThan(1);
  const first = await bar.getByRole('button').allInnerTexts();
  const seen: string[] = [];
  for (let i = 0; i < pages; i++) {
    await oneLine();
    // More… sits just before Clear on every page
    const names = (await bar.getByRole('button').allInnerTexts()).map((t) => t.trim());
    expect(names.slice(-2)).toEqual(['More…', 'Clear']);
    seen.push(...names.slice(0, -2));
    // the hand is never covered: the bar is the only thing between it and the edge
    const top = await dave.evaluate(() => {
      const r = document.querySelector('[data-testid="row-hand"] [data-h]')!.getBoundingClientRect();
      const el = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
      return !!el?.closest('[data-h]');
    });
    expect(top).toBe(true);
    await more.click();
  }
  // hide-shown-cards: a hand card can be shown too
  expect(seen).toEqual(['Info', 'Point', 'Show', 'Flip', 'Rotate', 'Reverse', 'Paint on']);
  // round again: back to the first page
  expect(await bar.getByRole('button').allInnerTexts()).toEqual(first);
  await expect(more).toHaveAttribute('aria-label', /page 1 of/);
  await ctx.close();

  const { ctx: c2, page: wide } = await newPlayer(browser, 'Wes');
  await createTable(wide, 'Wide bar table', { deck: 'builtin-standard-52' });
  await deal(wide, 2, { justMe: true });
  await expect(hand(wide)).toHaveCount(2);
  await settle(wide);
  await hand(wide).first().click();
  const wbar = wide.getByRole('toolbar', { name: 'Selection' });
  await expect(wbar.getByRole('button', { name: 'Reverse' })).toBeVisible();
  await expect(wbar.getByRole('button', { name: 'More…' })).toHaveCount(0);
  await c2.close();
});

test('full view actions: a tap on Select selects; a slide opens a ring of the card’s actions; dial to Flip and tap the centre; it stays open; tap Rotate twice; dial again; tap outside closes; Select closes; only what applies (phone)', async ({
  browser,
}) => {
  const { ctx, page: dave } = await newPlayer(browser, 'Dave', PHONE);
  await createTable(dave, 'Dial table', { deck: 'builtin-standard-52' });
  await deal(dave, 2, { justMe: true });
  await expect(hand(dave)).toHaveCount(2);
  await settle(dave);
  // a card face up on the Table
  const from = await center(dave, hand(dave).first());
  const table = dave.getByTestId('row-Table').locator('[data-h]');
  const to = await center(dave, dave.getByRole('region', { name: 'Table' }));
  await touchPath(dave, [
    ...line(from, { x: from.x, y: from.y - 60 }, 6),
    ...line({ x: from.x, y: from.y - 60 }, to, 10),
  ]);
  await expect(table).toHaveCount(1);
  await settle(dave);
  await touchPath(dave, [await center(dave, table.first())], { holdMs: 750 });
  const fv = dave.getByRole('dialog', { name: 'Card full view' });
  await expect(fv).toBeVisible();
  const select = fv.getByRole('button', { name: /^Select/ });
  const ring = dave.getByRole('menu', { name: 'Card actions' });

  // a tap still selects, and no ring opens
  await select.tap();
  await expect(select).toHaveAttribute('aria-pressed', 'true');
  await expect(ring).toHaveCount(0);
  await select.tap();
  await expect(select).toHaveAttribute('aria-pressed', 'false');

  // press and slide: the ring opens with Select focused; a face-up Table card has no Show or Peek
  const b = (await select.boundingBox())!;
  const s = { x: b.x + b.width / 2, y: b.y + b.height / 2 };
  const open = async () => {
    await dave.mouse.move(s.x, s.y);
    await dave.mouse.down();
    await dave.mouse.move(s.x, s.y - 30, { steps: 4 });
    await expect(dave.getByTestId('card-dial')).toBeVisible();
    return { x: s.x, y: s.y - 30 };
  };
  await open();
  await expect(ring.getByRole('menuitem')).toHaveText(['Select', 'Flip', 'Rotate', 'Point', 'Place marker']);
  await expect(dave.getByTestId('dial-centre')).toHaveText('Select');
  // the whole ring is on screen
  const vw = dave.viewportSize()!;
  for (const item of await ring.getByRole('menuitem').all()) {
    const r = (await item.boundingBox())!;
    expect(r.x).toBeGreaterThanOrEqual(0);
    expect(r.x + r.width).toBeLessThanOrEqual(vw.width);
    expect(r.y).toBeGreaterThanOrEqual(0);
  }
  // the finger on an action focuses it: Rotate at the bottom, then Flip on the right; it grows and the centre names it
  const at = async (name: string) => {
    const r = (await ring.getByRole('menuitem', { name }).boundingBox())!;
    return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
  };
  const rot = await at('Rotate');
  await dave.mouse.move(rot.x, rot.y, { steps: 6 });
  await expect(ring.getByRole('menuitem', { name: 'Rotate' })).toHaveAttribute('data-focus', 'true');
  const flip = await at('Flip');
  await dave.mouse.move(flip.x, flip.y, { steps: 6 });
  // release keeps the ring
  await expect(ring.getByRole('menuitem', { name: 'Flip' })).toHaveAttribute('data-focus', 'true');
  await expect(dave.getByTestId('dial-centre')).toHaveText('Flip');
  await dave.mouse.up();
  await expect(dave.getByTestId('card-dial')).toBeVisible();
  await dave.getByTestId('dial-centre').click();
  await expect(table.first()).toHaveAttribute('aria-label', 'Face-down card');
  await expect(fv).toBeVisible();
  // dial-stays-open: the ring stays, still on Flip, though face down the card now offers Peek too
  await expect(ring.getByRole('menuitem')).toHaveText(['Select', 'Flip', 'Rotate', 'Point', 'Peek']);
  await expect(ring.getByRole('menuitem', { name: 'Flip' })).toHaveAttribute('data-focus', 'true');

  // tap an action directly, twice
  await ring.getByRole('menuitem', { name: 'Rotate' }).click();
  await expect(table.first().getByTestId('card-turn')).toHaveAttribute('data-rot', '1');
  await ring.getByRole('menuitem', { name: 'Rotate' }).click();
  await expect(table.first().getByTestId('card-turn')).toHaveAttribute('data-rot', '2');
  await expect(dave.getByTestId('card-dial')).toBeVisible();

  // dial again: press on the centre and slide round to Point; lifting keeps the focus and does nothing
  const c = await center(dave, dave.getByTestId('dial-centre'));
  const pt = await at('Point');
  await dave.mouse.move(c.x, c.y);
  await dave.mouse.down();
  await dave.mouse.move(pt.x, pt.y, { steps: 8 });
  await expect(ring.getByRole('menuitem', { name: 'Point' })).toHaveAttribute('data-focus', 'true');
  await dave.mouse.up();
  await expect(dave.getByTestId('dial-centre')).toHaveText('Point');
  await expect(table.first().getByTestId('card-turn')).toHaveAttribute('data-rot', '2');
  // and by touch: slide from the centre to Rotate and lift
  const c2 = await center(dave, dave.getByTestId('dial-centre'));
  const rt = await at('Rotate');
  await touchPath(dave, line(c2, rt, 10));
  await expect(ring.getByRole('menuitem', { name: 'Rotate' })).toHaveAttribute('data-focus', 'true');
  await expect(table.first().getByTestId('card-turn')).toHaveAttribute('data-rot', '2');
  await expect(dave.getByTestId('card-dial')).toBeVisible();

  // tap outside: closes, nothing changes
  await dave.mouse.click(8, 8);
  await expect(ring).toHaveCount(0);
  await expect(table.first().getByTestId('card-turn')).toHaveAttribute('data-rot', '2');
  await expect(fv).toBeVisible();

  // Select still closes the ring
  await open();
  await dave.mouse.up();
  await ring.getByRole('menuitem', { name: 'Select' }).click();
  await expect(ring).toHaveCount(0);
  await expect(select).toHaveAttribute('aria-pressed', 'true');
  await ctx.close();
});

test('private cards: make Yes and No in Decks and clone one; pull them in; everyone sees the area and "Dave n/3"; Sam plays one; Dave edits it from full view and Sam sees it change in place; the host removes them', async ({
  browser,
}) => {
  const { ctx: c1, page: alex } = await newPlayer(browser, 'Alex');
  const { ctx: c2, page: dave } = await newPlayer(browser, 'Dave', PHONE);
  const { ctx: c3, page: sam } = await newPlayer(browser, 'Sam');
  for (const p of [alex, dave]) p.on('dialog', (d) => d.accept());

  // Decks: a new deck starts with a card showing off the maker: two lines of white text over a blue half block
  await dave.goto('/decks');
  const section = dave.getByRole('region', { name: 'My private cards' });
  const starter = section.getByTestId('private-card').getByRole('img', { name: 'Make it yours' });
  await expect(starter.getByTestId('cf-text')).toHaveJSProperty('innerText', 'Make it\nyours');
  await expect(starter.getByTestId('cf-text')).toHaveCSS('color', 'rgb(255, 255, 255)');
  await expect(starter.getByTestId('cf-block')).toHaveCSS('background-color', 'rgb(46, 111, 209)');
  // it deletes like any card, leaving the section empty; a card needs text or a colour
  await section.getByRole('button', { name: 'Delete Make it yours' }).click();
  await expect(section.getByText('No private cards yet.')).toBeVisible();
  await section.getByRole('button', { name: 'New card' }).click();
  const maker = dave.getByRole('dialog', { name: 'Card maker' });
  await maker.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(maker.getByRole('alert')).toHaveText('Add text or a colour');
  // "Yes": white half-height text over a green half block
  await maker.getByLabel('Card text').fill('Yes');
  await maker.getByRole('radiogroup', { name: 'Text size' }).getByRole('radio', { name: 'Half' }).click();
  await maker.getByRole('radiogroup', { name: 'Text colour' }).getByRole('radio', { name: 'White' }).click();
  await maker.getByLabel('Colour block').check();
  await maker.getByRole('radio', { name: '#2e9d4f' }).click();
  await expect(maker.getByRole('img', { name: 'Preview' }).getByTestId('cf-text')).toHaveText('Yes');
  await maker.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(maker).toHaveCount(0);
  await section.getByRole('button', { name: 'New card' }).click();
  await maker.getByLabel('Card text').fill('No');
  await maker.getByRole('button', { name: 'Save', exact: true }).click();
  await section.getByRole('button', { name: 'Clone Yes' }).click();
  const cards = section.getByTestId('private-card');
  await expect(cards).toHaveCount(3);
  await expect(cards.getByRole('img')).toHaveText([/^Yes1\/3/, /^Yes2\/3/, /^No3\/3/]);
  const yes = cards.first().getByTestId('cf-block');
  await expect(yes).toHaveCSS('background-color', 'rgb(46, 157, 79)');

  // at a table: not there until pulled in
  await createTable(alex, 'Private table', { deck: 'builtin-standard-52' });
  await joinTable(dave, 'Private table');
  await joinTable(sam, 'Private table');
  await expect(sam.getByRole('button', { name: 'Private', exact: true })).toHaveCount(0);
  await infoRing(dave, 'Decks');
  // (the Decks sheet's button; "+ Private cards" in the Areas row does the same)
  await dave.getByRole('dialog').getByRole('button', { name: 'Pull in my private cards' }).click();
  await expect(dave.getByRole('button', { name: 'Pull in my private cards' })).toHaveCount(0);
  await dave.keyboard.press('Escape');

  // Sam: the "Private" area with Dave's pile; Sam draws one and plays it on the Table
  const tab = sam
    .getByRole('navigation', { name: 'Areas' })
    .getByRole('button', { name: 'Private', exact: true });
  await tab.click();
  await expect(privatePile(sam, 'Dave').locator('.dk-ct')).toHaveText('3');
  await privatePile(sam, 'Dave').click();
  await sam.getByRole('button', { name: 'Draw 1 (hold to change)' }).click();
  await expect(hand(sam)).toHaveCount(1);
  await sam.getByRole('navigation', { name: 'Areas' }).getByRole('button', { name: 'Main' }).click();
  await settle(sam);
  await drag(sam, hand(sam).first(), await center(sam, sam.getByRole('region', { name: 'Table' })));
  const onTable = (p: Page) => p.getByTestId('row-Table').locator('[data-h]');
  await expect(onTable(sam)).toHaveCount(1);
  await expect(onTable(dave)).toHaveCount(1);
  await expect(onTable(dave).getByTestId('private-mark')).toHaveText(/^Dave [123]\/3$/);
  await expect(onTable(dave).getByTestId('mover')).toHaveText('S');

  // Dave opens full view on it: Edit card (in the ring) opens the maker; Sam sees the new text where the card lies
  await settle(dave);
  await touchPath(dave, [await center(dave, onTable(dave).first())], { holdMs: 750 });
  const fv = dave.getByRole('dialog', { name: 'Card full view' });
  await expect(fv).toBeVisible();
  const b = (await fv.locator('.dk-dial-btn').boundingBox())!;
  await dave.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
  await dave.mouse.down();
  await dave.mouse.move(b.x + b.width / 2, b.y + b.height / 2 - 30, { steps: 4 });
  await dave.mouse.up();
  await dave.getByRole('menu', { name: 'Card actions' }).getByRole('menuitem', { name: 'Edit card' }).click();
  await expect(maker).toBeVisible();
  await maker.getByLabel('Card text').fill('Later');
  await maker.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(maker).toHaveCount(0);
  await expect(onTable(sam).getByTestId('cf-text')).toHaveText('Later');
  await expect(onTable(sam)).toHaveCount(1);
  await expect(fv.getByRole('heading', { name: 'Later' }).or(fv.getByText('Later').first())).toBeVisible();

  // Sam's full view: no Edit card
  await settle(sam);
  await onTable(sam).first().click({ button: 'right' });
  const sfv = sam.getByRole('dialog', { name: 'Card full view' });
  await expect(sfv).toBeVisible();
  const sb = (await sfv.locator('.dk-dial-btn').boundingBox())!;
  await sam.mouse.move(sb.x + sb.width / 2, sb.y + sb.height / 2);
  await sam.mouse.down();
  await sam.mouse.move(sb.x + sb.width / 2, sb.y + sb.height / 2 - 30, { steps: 4 });
  await sam.mouse.up();
  await expect(
    sam.getByRole('menu', { name: 'Card actions' }).getByRole('menuitem', { name: 'Flip' }),
  ).toBeVisible();
  await expect(
    sam.getByRole('menu', { name: 'Card actions' }).getByRole('menuitem', { name: 'Edit card' }),
  ).toHaveCount(0);
  await expect(
    sam.getByRole('menu', { name: 'Card actions' }).getByRole('menuitem', { name: 'Clone card' }),
  ).toHaveCount(0);
  await expect(
    sam.getByRole('menu', { name: 'Card actions' }).getByRole('menuitem', { name: 'Delete card' }),
  ).toHaveCount(0);
  await sam.keyboard.press('Escape');
  await sam.keyboard.press('Escape');

  // the host removes Dave's private cards: gone from the Table; the Private area and Dave's empty pile stay
  await infoRing(alex, 'Decks');
  await alex.getByRole('dialog').getByRole('button', { name: "Dave's cards" }).click();
  await alex.getByRole('button', { name: "Remove Dave's private cards" }).click();
  await expect(onTable(sam)).toHaveCount(0);
  await expect(tab).toHaveCount(1);
  await tab.click();
  await expect(privatePile(sam, 'Dave')).toBeVisible();
  await expect(privatePile(sam, 'Dave').locator('.dk-ct')).toHaveCount(0);
  await closeAll(c1, c2, c3);
});

test('private card line breaks: a two-line card shows on two lines and is named on one; no fifth line', async ({
  browser,
}) => {
  const { ctx, page: dave } = await newPlayer(browser, 'Dave', PHONE);
  await dave.goto('/decks');
  const section = dave.getByRole('region', { name: 'My private cards' });
  await section.getByRole('button', { name: 'New card' }).click();
  const maker = dave.getByRole('dialog', { name: 'Card maker' });
  const box = maker.getByLabel('Card text');
  await box.fill('a\nb\nc\nd');
  await box.press('End');
  await box.press('Enter');
  await box.type('e');
  await expect(box).toHaveValue('a\nb\nc\nde');
  await box.fill('No\ntouchie');
  await expect(maker.getByRole('img', { name: 'Preview' }).getByTestId('cf-text')).toHaveJSProperty(
    'innerText',
    'No\ntouchie',
  );
  await maker.getByRole('button', { name: 'Save', exact: true }).click();
  const card = section.getByTestId('private-card').getByRole('img', { name: 'No touchie' });
  await expect(card.getByTestId('cf-text')).toHaveJSProperty('innerText', 'No\ntouchie');
  await ctx.close();
});

test('private cards entry: "+ Private cards" in the Areas row pulls them in and shows their area; with none yet it opens the maker; not for spectators', async ({
  browser,
}) => {
  const { ctx: c1, page: alex } = await newPlayer(browser, 'Alex');
  const { ctx: c2, page: dave } = await newPlayer(browser, 'Dave');
  const { ctx: c3, page: sam } = await newPlayer(browser, 'Sam');
  const { ctx: c4, page: kim } = await newPlayer(browser, 'Kim');
  // Sam has a card already (and no starter card); Dave has none
  await sam.goto('/decks');
  await dropPrivateCards(sam);
  await dropPrivateCards(dave);
  await sam.reload();
  await sam
    .getByRole('region', { name: 'My private cards' })
    .getByRole('button', { name: 'New card' })
    .click();
  await sam.getByRole('dialog', { name: 'Card maker' }).getByLabel('Card text').fill('Yes');
  await sam
    .getByRole('dialog', { name: 'Card maker' })
    .getByRole('button', { name: 'Save', exact: true })
    .click();
  await expect(sam.getByRole('region', { name: 'My private cards' }).getByTestId('private-card')).toHaveCount(
    1,
  );

  await createTable(alex, 'Entry table', { deck: 'builtin-standard-52' });
  await joinTable(dave, 'Entry table');
  await joinTable(sam, 'Entry table');
  await joinTable(kim, 'Entry table', { spectate: true });
  const areas = (p: Page) => p.getByRole('navigation', { name: 'Areas' });
  const entry = (p: Page) => areas(p).getByRole('button', { name: 'Pull in my private cards' });
  await expect(entry(dave)).toBeVisible();
  await expect(areas(kim)).toBeVisible();
  await expect(entry(kim)).toHaveCount(0);

  // one tap: Sam's card arrives and Sam sees the area
  await entry(sam).click();
  await expect(areas(sam).getByRole('button', { name: 'Private', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await expect(privatePile(sam, 'Sam').locator('.dk-ct')).toHaveText('1');
  await expect(entry(sam)).toHaveCount(0);

  // none yet: Dave makes "Wait" from the entry and it arrives in his pile
  await entry(dave).click();
  const maker = dave.getByRole('dialog', { name: 'Card maker' });
  await maker.getByLabel('Card text').fill('Wait');
  await maker.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(maker).toHaveCount(0);
  await expect(areas(dave).getByRole('button', { name: 'Private', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await expect(privatePile(dave, 'Dave').locator('.dk-ct')).toHaveText('1');
  await expect(entry(dave)).toHaveCount(0);
  await closeAll(c1, c2, c3, c4);
});

test('more menu stays open: flip a Table card face down and back with it selected throughout', async ({
  browser,
}) => {
  const { ctx, page: alex } = await newPlayer(browser, 'Alex');
  await createTable(alex, 'Menu table', { deck: 'builtin-standard-52' });
  await deal(alex, 1, { justMe: true });
  await expect(hand(alex)).toHaveCount(1);
  await settle(alex);
  await drag(alex, hand(alex).first(), await center(alex, alex.getByRole('region', { name: 'Table' })));
  const card = alex.getByTestId('row-Table').locator('[data-h]');
  await expect(card).toHaveAttribute('aria-label', / of /);
  await settle(alex);
  await card.click();
  await expect(alex.getByTestId('selection-count')).toHaveText('1 selected');
  await more(alex, 'Flip');
  await expect(card).toHaveAttribute('aria-label', 'Face-down card');
  await expect(alex.getByTestId('selection-count')).toHaveText('1 selected');
  await alex.getByRole('toolbar', { name: 'Selection' }).getByRole('button', { name: 'Flip' }).click();
  await expect(card).toHaveAttribute('aria-label', / of /);
  await expect(alex.getByTestId('selection-count')).toHaveText('1 selected');
  await ctx.close();
});

test('pick colour from card: choose a deck, scrub to the card with an image, press and lift on its red half; the block turns on in red', async ({
  browser,
}) => {
  const { ctx, page: dave } = await newPlayer(browser, 'Dave', PHONE);
  await dave.goto('/decks');
  // an image that is red on top and blue below, uploaded as a card face
  const imageId = await uploadHalves(dave);
  await makeDeck(dave, 'Halves', [
    { name: 'Plain', count: 1 },
    { name: 'Halves', count: 1, frontImageId: imageId },
  ]);
  await dave.reload();
  await dave
    .getByRole('region', { name: 'My private cards' })
    .getByRole('button', { name: 'New card' })
    .click();
  const maker = dave.getByRole('dialog', { name: 'Card maker' });
  await maker.getByLabel('Card text').fill('Red');
  await expect(maker.getByRole('img', { name: 'Preview' }).getByTestId('cf-block')).toHaveCount(0);
  await maker.getByRole('button', { name: 'Pick from a card' }).click();
  const picker = dave.getByRole('dialog', { name: 'Pick from a card' });
  await picker.getByLabel('Deck').selectOption({ label: 'Halves' });
  // only cards with an image are offered
  await expect(picker.getByText('Halves · 1 of 1')).toBeVisible();
  const img = picker.locator('.cfc-img');
  await expect(img).toBeVisible();
  await expect
    .poll(() => img.evaluate((e: HTMLImageElement) => e.complete && e.naturalWidth))
    .toBeGreaterThan(0);
  const b = (await img.boundingBox())!;
  await dave.mouse.move(b.x + b.width / 2, b.y + b.height / 4);
  await dave.mouse.down();
  await expect(dave.getByTestId('sampled')).toBeVisible();
  await dave.mouse.up();
  await expect(picker).toHaveCount(0);
  const block = maker.getByRole('img', { name: 'Preview' }).getByTestId('cf-block');
  await expect(block).toHaveCount(1);
  const rgb = await block.evaluate((e) => getComputedStyle(e).backgroundColor);
  const [r, g, bl] = rgb.match(/\d+/g)!.map(Number);
  expect(r).toBeGreaterThan(220);
  expect(g).toBeLessThan(40);
  expect(bl).toBeLessThan(40);
  await ctx.close();
});

test('clone a private card at the table: Clone card in full view opens the maker with a copy; closing makes nothing; saving adds a new card to my pile and my private cards', async ({
  browser,
}) => {
  const { ctx, page: dave } = await newPlayer(browser, 'Dave');
  await dave.goto('/decks');
  await dropPrivateCards(dave);
  await dave.reload();
  const section = dave.getByRole('region', { name: 'My private cards' });
  await section.getByRole('button', { name: 'New card' }).click();
  const maker = dave.getByRole('dialog', { name: 'Card maker' });
  await maker.getByLabel('Card text').fill('No touchie');
  await maker.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(section.getByTestId('private-card')).toHaveCount(1);

  await dave.goto('/');
  await createTable(dave, 'Clone table', { deck: 'builtin-standard-52' });
  await dave
    .getByRole('navigation', { name: 'Areas' })
    .getByRole('button', { name: 'Pull in my private cards' })
    .click();
  const pile = privatePile(dave, 'Dave');
  await expect(pile.locator('.dk-ct')).toHaveText('1');
  // take it into my hand, where I see its face, then open full view on it
  await settle(dave);
  await drag(
    dave,
    pile.locator('[data-h]').first(),
    await center(dave, dave.getByRole('region', { name: 'Your hand' })),
  );
  const inHand = hand(dave);
  await expect(inHand).toHaveCount(1);
  await expect(inHand.getByTestId('cf-text')).toHaveText('No touchie');
  await settle(dave);
  const ring = async () => {
    const fv = dave.getByRole('dialog', { name: 'Card full view' });
    // full view stays open after the maker closes
    if (!(await fv.isVisible())) await inHand.first().click({ button: 'right' });
    await expect(fv).toBeVisible();
    const b = (await fv.locator('.dk-dial-btn').boundingBox())!;
    await dave.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
    await dave.mouse.down();
    await dave.mouse.move(b.x + b.width / 2, b.y + b.height / 2 - 30, { steps: 4 });
    await dave.mouse.up();
    return dave.getByRole('menu', { name: 'Card actions' });
  };
  const myCards = () =>
    dave.evaluate(async () => {
      const r = await fetch('/api/private-deck', {
        headers: { authorization: `Bearer ${sessionStorage.getItem('vct.token')}` },
      });
      return ((await r.json()).cards as { name: string }[]).map((c) => c.name);
    });

  // closing the maker makes nothing
  await (await ring()).getByRole('menuitem', { name: 'Clone card' }).click();
  await expect(maker.getByRole('heading', { name: 'Clone card' })).toBeVisible();
  await expect(maker.getByLabel('Card text')).toHaveValue('No touchie');
  await maker.getByRole('button', { name: /close/i }).click();
  await expect(maker).toHaveCount(0);
  expect(await myCards()).toEqual(['No touchie']);

  // a variant: saved as a new card, the original unchanged, the copy in my pile
  await (await ring()).getByRole('menuitem', { name: 'Clone card' }).click();
  await maker.getByLabel('Card text').fill('Yes touchie');
  await maker.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(maker).toHaveCount(0);
  await expect(pile.locator('.dk-ct')).toHaveText('1');
  await expect(inHand.getByTestId('cf-text')).toHaveText('No touchie');
  expect(await myCards()).toEqual(['No touchie', 'Yes touchie']);
  await ctx.close();
});

test('delete a private card at the table: Delete card in full view asks first, naming the table; cancelling keeps it; confirming removes it from the table and my private cards, and full view moves on', async ({
  browser,
}) => {
  const { ctx, page: dave } = await newPlayer(browser, 'Dave');
  await dave.goto('/decks');
  await dropPrivateCards(dave);
  await dave.reload();
  const section = dave.getByRole('region', { name: 'My private cards' });
  const maker = dave.getByRole('dialog', { name: 'Card maker' });
  for (const text of ['One', 'Two']) {
    await section.getByRole('button', { name: 'New card' }).click();
    await maker.getByLabel('Card text').fill(text);
    await maker.getByRole('button', { name: 'Save', exact: true }).click();
    await expect(maker).toHaveCount(0);
  }
  await expect(section.getByTestId('private-card')).toHaveCount(2);

  await dave.goto('/');
  await createTable(dave, 'Delete table', { deck: 'builtin-standard-52' });
  await dave
    .getByRole('navigation', { name: 'Areas' })
    .getByRole('button', { name: 'Pull in my private cards' })
    .click();
  const pile = privatePile(dave, 'Dave');
  await expect(pile.locator('.dk-ct')).toHaveText('2');
  for (const n of [1, 2]) {
    await settle(dave);
    await drag(
      dave,
      pile.locator('[data-h]').first(),
      await center(dave, dave.getByRole('region', { name: 'Your hand' })),
    );
    await expect(hand(dave)).toHaveCount(n);
  }
  await settle(dave);
  const fv = dave.getByRole('dialog', { name: 'Card full view' });
  const first = (await hand(dave).first().getByTestId('cf-text').textContent())!;
  const other = first === 'One' ? 'Two' : 'One';
  const ring = async () => {
    if (!(await fv.isVisible())) await hand(dave).first().click({ button: 'right' });
    await expect(fv).toBeVisible();
    const b = (await fv.locator('.dk-dial-btn').boundingBox())!;
    await dave.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
    await dave.mouse.down();
    await dave.mouse.move(b.x + b.width / 2, b.y + b.height / 2 - 30, { steps: 4 });
    await dave.mouse.up();
    return dave.getByRole('menu', { name: 'Card actions' });
  };
  const myCards = () =>
    dave.evaluate(async () => {
      const r = await fetch('/api/private-deck', {
        headers: { authorization: `Bearer ${sessionStorage.getItem('vct.token')}` },
      });
      return ((await r.json()).cards as { name: string }[]).map((c) => c.name);
    });
  let asked = '';

  // cancelling keeps the card
  dave.once('dialog', (d) => {
    asked = d.message();
    void d.dismiss();
  });
  await (await ring()).getByRole('menuitem', { name: 'Delete card' }).click();
  await expect
    .poll(() => asked)
    .toBe(`Delete "${first}" from your private cards? It leaves every table it's on: Delete table.`);
  await expect(dave.getByRole('menu', { name: 'Card actions' })).toHaveCount(0);
  expect(await myCards()).toEqual(['One', 'Two']);
  await expect(hand(dave)).toHaveCount(2);

  // confirming: gone from my hand and my private cards; full view shows the other card
  dave.once('dialog', (d) => void d.accept());
  await (await ring()).getByRole('menuitem', { name: 'Delete card' }).click();
  await expect(hand(dave)).toHaveCount(1);
  await expect.poll(myCards).toEqual([other]);
  await expect(fv).toBeVisible();
  await expect(fv.getByTestId('cf-text').first()).toHaveText(other);

  // the last one: full view closes
  dave.once('dialog', (d) => void d.accept());
  await (await ring()).getByRole('menuitem', { name: 'Delete card' }).click();
  await expect(hand(dave)).toHaveCount(0);
  await expect(fv).toHaveCount(0);
  expect(await myCards()).toEqual([]);
  await ctx.close();
});

/** pick-colour-from-card: uploads a card image that is red on top and blue below; returns its id. */
async function uploadHalves(p: Page) {
  return p.evaluate(async () => {
    const c = document.createElement('canvas');
    c.width = 250;
    c.height = 350;
    const g = c.getContext('2d')!;
    g.fillStyle = '#ff0000';
    g.fillRect(0, 0, 250, 175);
    g.fillStyle = '#0000ff';
    g.fillRect(0, 175, 250, 175);
    const blob: Blob = await new Promise((r) => c.toBlob((b) => r(b!), 'image/png'));
    const fd = new FormData();
    fd.append('file', blob, 'halves.png');
    const res = await fetch('/api/images', {
      method: 'POST',
      headers: { authorization: `Bearer ${sessionStorage.getItem('vct.token')}` },
      body: fd,
    });
    return (await res.json()).id as string;
  });
}

/** pick-colour-from-card: presses and lifts on the top (red) half of the picker's card; the picker closes. */
async function sampleRed(p: Page) {
  const picker = p.getByRole('dialog', { name: 'Pick from a card' });
  const img = picker.locator('.cfc-img');
  await expect(img).toBeVisible();
  await expect
    .poll(() => img.evaluate((e: HTMLImageElement) => e.complete && e.naturalWidth))
    .toBeGreaterThan(0);
  const b = (await img.boundingBox())!;
  await p.mouse.move(b.x + b.width / 2, b.y + b.height / 4);
  await p.mouse.down();
  await expect(p.getByTestId('sampled')).toBeVisible();
  await p.mouse.up();
  await expect(picker).toHaveCount(0);
}

test('pick colour from the table: On the table lists the Table and my hand but not the face-down pile; a card on the Table gives its red', async ({
  browser,
}) => {
  const { ctx, page: dave } = await newPlayer(browser, 'Dave');
  const imageId = await uploadHalves(dave);
  const deckId = await makeDeck(dave, 'Halves', [{ name: 'Halves', count: 4, frontImageId: imageId }]);
  await createTable(dave, 'Sample table', { deck: deckId });
  await deal(dave, 2, { justMe: true, pile: 'Halves' });
  await expect(hand(dave)).toHaveCount(2);
  await settle(dave);
  await drag(dave, hand(dave).first(), await center(dave, dave.getByRole('region', { name: 'Table' })));
  await expect(dave.getByTestId('row-Table').locator('[data-h]')).toHaveCount(1);
  await settle(dave);

  // no private cards yet: + Private cards opens the maker at the table
  await dropPrivateCards(dave);
  await dave
    .getByRole('navigation', { name: 'Areas' })
    .getByRole('button', { name: 'Pull in my private cards' })
    .click();
  const maker = dave.getByRole('dialog', { name: 'Card maker' });
  await maker.getByRole('button', { name: 'Pick from a card' }).click();
  const picker = dave.getByRole('dialog', { name: 'Pick from a card' });
  const onTable = picker.locator('optgroup[label="On the table"] option');
  await expect(onTable).toHaveText(['Table', 'Hand · you']);
  await expect(picker.locator('optgroup[label="At this table"] option')).toHaveText(['Halves']);
  await picker.getByLabel('Deck').selectOption({ label: 'Table' });
  await expect(picker.getByText('Halves · 1 of 1')).toBeVisible();
  await sampleRed(dave);
  const block = maker.getByRole('img', { name: 'Preview' }).getByTestId('cf-block');
  await expect(block).toHaveCount(1);
  const [r, g, bl] = (await block.evaluate((e) => getComputedStyle(e).backgroundColor))
    .match(/\d+/g)!
    .map(Number);
  expect(r).toBeGreaterThan(220);
  expect(g).toBeLessThan(40);
  expect(bl).toBeLessThan(40);
  await ctx.close();
});

test('hide shown cards: Show from the ring then Hide in its place; Show and Hide for two hand cards on the bar; none for a Table card', async ({
  browser,
}) => {
  const { ctx: c1, page: dave } = await newPlayer(browser, 'Dave');
  const { ctx: c2, page: sam } = await newPlayer(browser, 'Sam');
  await createTable(dave, 'Hide table', { deck: 'builtin-standard-52' });
  await joinTable(sam, 'Hide table');
  await deal(dave, 3, { justMe: true });
  await expect(hand(dave)).toHaveCount(3);
  await settle(dave);
  await drag(dave, hand(dave).nth(2), await center(dave, dave.getByRole('region', { name: 'Table' })));
  await expect(hand(dave)).toHaveCount(2);
  await settle(dave);
  await sam.getByTestId('seat-Dave').click();
  const samSees = sam.getByTestId('row-other-hand').locator('[data-h]');
  await expect(samSees).toHaveCount(2);
  await expect(samSees.first()).toHaveAttribute('aria-label', 'Face-down card');

  // the ring: Show, then Hide where Show was
  const ring = async () => {
    const fv = dave.getByRole('dialog', { name: 'Card full view' });
    if (!(await fv.isVisible())) await hand(dave).first().click({ button: 'right' });
    await expect(fv).toBeVisible();
    const b = (await fv.locator('.dk-dial-btn').boundingBox())!;
    await dave.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
    await dave.mouse.down();
    await dave.mouse.move(b.x + b.width / 2, b.y + b.height / 2 - 30, { steps: 4 });
    await dave.mouse.up();
    return dave.getByRole('menu', { name: 'Card actions' });
  };
  let menu = await ring();
  await expect(menu.getByRole('menuitem', { name: 'Hide' })).toHaveCount(0);
  await menu.getByRole('menuitem', { name: 'Show' }).click();
  await expect(samSees.first()).not.toHaveAttribute('aria-label', 'Face-down card');
  // dial-stays-open: the ring stays after acting; a tap outside closes it
  await dave.mouse.click(8, 8);
  await expect(dave.getByRole('menu', { name: 'Card actions' })).toHaveCount(0);
  menu = await ring();
  await expect(menu.getByRole('menuitem', { name: 'Show' })).toHaveCount(0);
  await menu.getByRole('menuitem', { name: 'Hide' }).click();
  await expect(samSees.first()).toHaveAttribute('aria-label', 'Face-down card');
  await dave.mouse.click(8, 8);
  await expect(dave.getByRole('menu', { name: 'Card actions' })).toHaveCount(0);
  const fv = dave.getByRole('dialog', { name: 'Card full view' });
  if (await fv.isVisible()) await dave.getByRole('button', { name: 'Close full view' }).click();
  await expect(fv).toHaveCount(0);

  // the bar: both hand cards at once, still selected afterwards
  for (const c of await hand(dave).all()) await c.click();
  await expect(dave.getByTestId('selection-count')).toHaveText('2 selected');
  const bar = dave.getByRole('toolbar', { name: 'Selection' });
  await expect(bar.getByRole('button', { name: 'Hide', exact: true })).toHaveCount(0);
  await bar.getByRole('button', { name: 'Show', exact: true }).click();
  await expect(samSees.nth(0)).not.toHaveAttribute('aria-label', 'Face-down card');
  await expect(samSees.nth(1)).not.toHaveAttribute('aria-label', 'Face-down card');
  await expect(bar.getByRole('button', { name: 'Show', exact: true })).toHaveCount(0);
  await bar.getByRole('button', { name: 'Hide', exact: true }).click();
  await expect(samSees.nth(0)).toHaveAttribute('aria-label', 'Face-down card');
  await expect(samSees.nth(1)).toHaveAttribute('aria-label', 'Face-down card');
  await expect(dave.getByTestId('selection-count')).toHaveText('2 selected');

  // a Table card with them: neither
  await dave.getByTestId('row-Table').locator('[data-h]').first().click();
  await expect(dave.getByTestId('selection-count')).toHaveText('3 selected in 2 zones');
  await expect(bar.getByRole('button', { name: 'Show', exact: true })).toHaveCount(0);
  await expect(bar.getByRole('button', { name: 'Hide', exact: true })).toHaveCount(0);
  await closeAll(c1, c2);
});

test('no stuck zoom on a phone: every field in the card maker, Pick from a card, the Deal sheet and Table settings is at least 16px, so focusing one never zooms', async ({
  browser,
}) => {
  const { ctx, page: dave } = await newPlayer(browser, 'Dave', PHONE);
  /** The visible text fields, selects and textareas in the topmost dialog smaller than 16px. */
  const small = () =>
    dave.evaluate(() => {
      const dialogs = [...document.querySelectorAll('[role="dialog"]')];
      const top = dialogs[dialogs.length - 1] ?? document.body;
      return [...top.querySelectorAll<HTMLElement>('input, select, textarea')]
        .filter(
          (el) =>
            !['range', 'checkbox', 'radio', 'color', 'file', 'hidden'].includes(
              (el as HTMLInputElement).type,
            ),
        )
        .filter((el) => el.offsetParent !== null)
        .map(
          (el) =>
            [
              el.getAttribute('aria-label') ?? el.id ?? el.tagName,
              parseFloat(getComputedStyle(el).fontSize),
            ] as const,
        )
        .filter(([, px]) => px < 16);
    });
  await createTable(dave, 'Zoom table', { deck: 'builtin-standard-52' });
  await dave.getByTestId('pile-Standard 52').click();
  await dave.getByRole('button', { name: 'Deal…' }).click();
  await expect(dave.locator('#dk-deal')).toBeVisible();
  expect(await small()).toEqual([]);
  await dave.keyboard.press('Escape');
  await dave.getByRole('button', { name: 'Table settings' }).click();
  await expect(dave.getByRole('dialog')).toBeVisible();
  expect(await small()).toEqual([]);
  await dave.getByRole('dialog').getByRole('button', { name: 'Close', exact: true }).click();
  await dave
    .getByRole('navigation', { name: 'Areas' })
    .getByRole('button', { name: 'Pull in my private cards' })
    .click();
  // (a new player's deck holds the starter card: the entry pulls it in; the maker opens from Decks)
  await dave.goto('/decks');
  await dave
    .getByRole('region', { name: 'My private cards' })
    .getByRole('button', { name: 'New card' })
    .click();
  const maker = dave.getByRole('dialog', { name: 'Card maker' });
  await expect(maker.getByLabel('Card text')).toBeVisible();
  expect(await small()).toEqual([]);
  await maker.getByRole('button', { name: 'Pick from a card' }).click();
  await expect(dave.getByRole('dialog', { name: 'Pick from a card' })).toBeVisible();
  expect(await small()).toEqual([]);
  await ctx.close();
});

test('move area tabs on a phone: while editing Bank, its arrows move it left and right for everyone; disabled at the ends; gone after Done and for others', async ({
  browser,
}) => {
  const { ctx: c1, page: dave } = await newPlayer(browser, 'Dave', PHONE);
  const { ctx: c2, page: sam } = await newPlayer(browser, 'Sam');
  await createTable(dave, 'Tab table', { deck: 'builtin-standard-52' });
  await joinTable(sam, 'Tab table');
  const done = () => dave.getByRole('button', { name: 'Done', exact: true }).first().click();
  for (const name of ['Bank', 'Vault']) {
    await dave.getByRole('button', { name: 'Map', exact: true }).click();
    await dave.getByRole('button', { name: '+ New area' }).click();
    await dave.locator('#dk-an').fill(name);
    await dave.getByRole('button', { name: 'Add area' }).click();
    await expect(dave.getByText(`You're editing ${name}`)).toBeVisible();
    await done();
  }
  const tabs = (p: Page) =>
    p
      .getByRole('navigation', { name: 'Areas' })
      .locator('.dk-tab[aria-pressed]:not(:text-is("Edit")):not(:text-is("Done"))');
  await expect(tabs(sam)).toHaveText(['Main', 'Bank', 'Vault']);
  const left = dave.getByRole('button', { name: 'Move Bank left' });
  const right = dave.getByRole('button', { name: 'Move Bank right' });
  await expect(left).toHaveCount(0);

  await dave
    .getByRole('navigation', { name: 'Areas' })
    .getByRole('button', { name: 'Bank', exact: true })
    .click();
  await dave.getByRole('button', { name: 'Edit', exact: true }).click();
  await expect(dave.getByText("You're editing Bank")).toBeVisible();
  await left.click();
  // (Sam's Bank tab names its editor)
  await expect(tabs(sam)).toHaveText([/^Bank/, 'Main', 'Vault']);
  await expect(tabs(dave)).toHaveText(['Bank', 'Main', 'Vault']);
  await expect(left).toBeDisabled();
  await right.click();
  await right.click();
  await expect(tabs(sam)).toHaveText(['Main', 'Vault', /^Bank/]);
  await expect(right).toBeDisabled();
  await expect(left).toBeEnabled();
  // only the editor has them
  await expect(sam.getByRole('button', { name: /^Move Bank/ })).toHaveCount(0);
  // the sheet's button says it moves too
  await expect(dave.getByRole('button', { name: 'Rename, move or remove area' })).toBeVisible();
  await done();
  await expect(left).toHaveCount(0);
  await expect(right).toHaveCount(0);
  await closeAll(c1, c2);
});

test('private piles per player: Dave and Bill pull in at a plain table; Private shows both piles; Main shows each player only their own', async ({
  browser,
}) => {
  const { ctx: c1, page: dave } = await newPlayer(browser, 'Dave');
  const { ctx: c2, page: bill } = await newPlayer(browser, 'Bill');
  await createTable(dave, 'Private piles table', { deck: 'builtin-standard-52' });
  await joinTable(bill, 'Private piles table');
  const areas = (p: Page) => p.getByRole('navigation', { name: 'Areas' });
  for (const p of [dave, bill]) {
    // (a new player's deck holds the starter card)
    await areas(p).getByRole('button', { name: 'Pull in my private cards' }).click();
    await expect(areas(p).getByRole('button', { name: 'Pull in my private cards' })).toHaveCount(0);
  }
  // Private: every player's pile, by player
  await areas(dave).getByRole('button', { name: 'Private', exact: true }).click();
  await expect(privatePile(dave, 'Dave').locator('.dk-ct')).toHaveText('1');
  await expect(privatePile(dave, 'Bill').locator('.dk-ct')).toHaveText('1');

  // Dave shows the private pile in Main as the copy of the player whose side is shown
  await areas(dave).getByRole('button', { name: 'Main', exact: true }).click();
  await dave.getByRole('button', { name: 'Edit', exact: true }).click();
  await dave.getByRole('button', { name: '+ Show zones from other areas' }).click();
  await dave.getByRole('dialog').locator('label', { hasText: 'Private cards' }).click();
  await dave.locator('#dk-copies').selectOption({ label: 'The copy of the player whose side is shown' });
  await dave.getByRole('button', { name: 'Show 1 zone here' }).click();
  await dave.getByRole('button', { name: 'Done', exact: true }).first().click();

  // in Main, each sees only their own pile
  const region = (p: Page, who: string) =>
    p.getByRole('region', { name: `${who}'s Private cards`, exact: true });
  await expect(region(dave, 'Dave')).toBeVisible();
  await expect(region(dave, 'Bill')).toHaveCount(0);
  await areas(bill).getByRole('button', { name: 'Main', exact: true }).click();
  await expect(region(bill, 'Bill')).toBeVisible();
  await expect(region(bill, 'Dave')).toHaveCount(0);
  await Promise.all([c1.close(), c2.close()]);
});

test('dial-button-follows: the dial button takes on the dialled action until full view or Info closes (phone)', async ({
  browser,
}) => {
  test.setTimeout(90_000);
  const { ctx, page: dave } = await newPlayer(browser, 'Dave', PHONE);
  await createTable(dave, 'Follow table', { deck: 'builtin-standard-52' });
  await deal(dave, 2, { justMe: true });
  await expect(hand(dave)).toHaveCount(2);
  await settle(dave);
  // two face-up cards on the Table
  const table = dave.getByTestId('row-Table').locator('[data-h]');
  for (let k = 1; k <= 2; k++) {
    const from = await center(dave, hand(dave).first());
    const to = await center(dave, dave.getByRole('region', { name: 'Table' }));
    await touchPath(dave, [
      ...line(from, { x: from.x, y: from.y - 60 }, 6),
      ...line({ x: from.x, y: from.y - 60 }, to, 10),
    ]);
    await expect(table).toHaveCount(k);
    await settle(dave);
  }
  const fv = dave.getByRole('dialog', { name: 'Card full view' });
  const openFull = async () => {
    await touchPath(dave, [await center(dave, table.first())], { holdMs: 750 });
    await expect(fv).toBeVisible();
  };
  const btn = () => fv.locator('.dk-fv-select');
  /** press the dial button, slide onto `item` in its ring, lift, and tap outside the ring */
  const dialTo = async (button: ReturnType<Page['locator']>, menu: string, item: string) => {
    const b = (await button.boundingBox())!;
    const s = { x: b.x + b.width / 2, y: b.y + b.height / 2 };
    await dave.mouse.move(s.x, s.y);
    await dave.mouse.down();
    await dave.mouse.move(s.x, s.y - 30, { steps: 4 });
    const it = dave.getByRole('menu', { name: menu }).getByRole('menuitem', { name: item, exact: true });
    const t = (await it.boundingBox())!;
    await dave.mouse.move(t.x + t.width / 2, t.y + t.height / 2, { steps: 6 });
    await expect(dave.getByTestId('dial-centre')).toHaveText(item);
    await expect(button).toHaveText(item);
    await dave.mouse.up();
    await dave.mouse.click(3, 3); // outside the ring: closes it, keeps the button's action
    await expect(dave.getByRole('menu', { name: menu })).toHaveCount(0);
  };

  // full view: dial to Flip; the button reads Flip and flips the card
  await openFull();
  await expect(btn()).toHaveText('Select');
  await dialTo(btn(), 'Card actions', 'Flip');
  await expect(btn()).toHaveText('Flip');
  await btn().click();
  await expect(table.first()).toHaveClass(/\bback\b/);
  // the next card keeps it
  await fv.getByRole('button', { name: 'Next card' }).click();
  await expect(btn()).toHaveText('Flip');
  // the ring opens on the current action
  const b = (await btn().boundingBox())!;
  await dave.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
  await dave.mouse.down();
  await dave.mouse.move(b.x + b.width / 2, b.y + b.height / 2 - 30, { steps: 4 });
  await expect(dave.getByTestId('dial-centre')).toHaveText('Flip');
  await dave.mouse.up();
  await dave.mouse.click(3, 3);
  // closing full view resets it
  await fv.getByRole('button', { name: 'Close full view' }).click();
  await openFull();
  await expect(btn()).toHaveText(/^Select/);
  await fv.getByRole('button', { name: 'Close full view' }).click();

  // Info: Leave table is in the ring; dial to Settings; the button opens Settings; reopening Info resets it
  await dave.getByRole('button', { name: 'Info', exact: true }).click();
  const leave = dave.locator('.dk-info-leave');
  await expect(leave).toHaveText('Leave table');
  await dialTo(leave, 'Table actions', 'Settings');
  await expect(leave).toHaveText('Settings');
  await leave.click();
  await expect(dave.getByRole('dialog', { name: 'Table' })).toBeVisible();
  await dave
    .getByRole('dialog', { name: 'Table' })
    .getByRole('button', { name: 'Close', exact: true })
    .click();
  await dave.getByRole('button', { name: 'Info', exact: true }).click();
  await expect(leave).toHaveText('Leave table');
  // Leave table from the ring still asks first
  let asked = '';
  dave.once('dialog', (d) => {
    asked = d.message();
    void d.dismiss();
  });
  const lb = (await leave.boundingBox())!;
  await dave.mouse.move(lb.x + lb.width / 2, lb.y + lb.height / 2);
  await dave.mouse.down();
  await dave.mouse.move(lb.x + lb.width / 2, lb.y + lb.height / 2 - 30, { steps: 4 });
  await dave.mouse.up();
  await dave
    .getByRole('menu', { name: 'Table actions' })
    .getByRole('menuitem', { name: 'Leave table' })
    .click();
  await expect.poll(() => asked).toBe('Leave this table?');
  await expect(dave.getByRole('button', { name: 'Table settings' })).toBeVisible();
  await ctx.close();
});

test('collapsed-turn-button: with the header collapsed the mode pill reads Next or whose turn it is; a hold offers to switch modes (phone)', async ({
  browser,
}) => {
  const { ctx: c1, page: alex } = await newPlayer(browser, 'Alex', PHONE);
  const { ctx: c2, page: sam } = await newPlayer(browser, 'Sam', PHONE);
  await createTable(alex, 'Pill table', { deck: 'builtin-standard-52' });
  await joinTable(sam, 'Pill table');
  await sam.getByTestId('mode-chip').click();
  await sam.getByRole('button', { name: 'Switch' }).click();
  await expect(alex.getByTestId('turn-bar')).toHaveText(/your turn/);
  // header visible: unchanged
  await expect(alex.getByTestId('mode-chip')).toHaveText('Turn-based');
  for (const p of [alex, sam]) await p.getByRole('button', { name: 'Hide players and areas' }).click();
  const pill = (p: Page) => p.getByTestId('mode-chip');
  await expect(pill(alex)).toHaveText('ANextS');
  await expect(pill(sam)).toHaveText("AAlex's turnS");
  // the other player's tap only says whose turn it is
  await pill(sam).click();
  await expect(sam.getByText("It's Alex's turn")).toBeVisible();
  await expect(sam.getByRole('dialog')).toHaveCount(0);
  await expect(pill(sam)).toHaveText("AAlex's turnS");
  // the active player's tap passes the turn
  await pill(alex).click();
  await expect(pill(alex)).toHaveText("SSam's turnA");
  await expect(pill(sam)).toHaveText('SNextA');
  // a hold offers to switch modes (and the lift is not a tap)
  await settle(sam);
  await touchPath(sam, [await center(sam, pill(sam))], { holdMs: 800 });
  await expect(sam.getByRole('dialog', { name: 'Switch to real-time?' })).toBeVisible();
  await expect(pill(sam)).toHaveText('SNextA');
  await sam.getByRole('button', { name: 'Cancel' }).click();
  // with the header visible again a tap opens the switch sheet, as before
  await sam.getByRole('button', { name: 'Show players and areas' }).click();
  await expect(pill(sam)).toHaveText('Turn-based');
  await pill(sam).click();
  await expect(sam.getByRole('dialog', { name: 'Switch to real-time?' })).toBeVisible();
  await Promise.all([c1.close(), c2.close()]);
});

test('marker-placement: Place marker in full view moves the markers on every card of that deck, for everyone (phone)', async ({
  browser,
}) => {
  const { ctx: c1, page: alex } = await newPlayer(browser, 'Alex', PHONE);
  const { ctx: c2, page: sam } = await newPlayer(browser, 'Sam', PHONE);
  await createTable(alex, 'Marker table', { deck: 'builtin-standard-52' });
  await joinTable(sam, 'Marker table');
  await deal(alex, 1);
  for (const p of [alex, sam]) {
    await expect(hand(p)).toHaveCount(1);
    await drag(p, hand(p).first(), await center(p, p.getByRole('region', { name: 'Table' })));
  }
  for (const p of [alex, sam]) await expect(p.getByTestId('row-Table').locator('[data-h]')).toHaveCount(2);
  for (const p of [alex, sam]) {
    await infoRing(p, 'Show markers');
    await p.mouse.click(4, 4);
    await expect(p.getByRole('menu', { name: 'Table actions' })).toHaveCount(0);
    if (await p.getByRole('button', { name: 'Close panel' }).count())
      await p.getByRole('button', { name: 'Close panel' }).click();
  }
  // where the marker sits on a card, as fractions of the card
  const where = async (p: Page) => {
    const mover = p.getByTestId('row-Table').getByTestId('mover');
    await expect(mover).toHaveCount(1);
    const card = p
      .getByTestId('row-Table')
      .locator('[data-h]')
      .filter({ has: p.getByTestId('mover') });
    const c = (await card.boundingBox())!;
    const m = (await mover.boundingBox())!;
    expect(m.x).toBeGreaterThanOrEqual(c.x - 0.5);
    expect(m.y).toBeGreaterThanOrEqual(c.y - 0.5);
    expect(m.x + m.width).toBeLessThanOrEqual(c.x + c.width + 0.5);
    expect(m.y + m.height).toBeLessThanOrEqual(c.y + c.height + 0.5);
    return { x: (m.x + m.width / 2 - c.x) / c.width, y: (m.y + m.height / 2 - c.y) / c.height };
  };
  for (const p of [alex, sam]) {
    const at = await where(p);
    expect(at.x).toBeLessThan(0.3);
    expect(at.y).toBeLessThan(0.2);
  }
  // Alex opens full view on Sam's card and chooses Place marker from the ring
  const placer = alex.getByRole('dialog', { name: 'Place marker' });
  const openPlacer = async () => {
    await settle(alex);
    const card = alex
      .getByTestId('row-Table')
      .locator('[data-h]')
      .filter({ has: alex.getByTestId('mover') });
    await touchPath(alex, [await center(alex, card)], { holdMs: 750 });
    const fv = alex.getByRole('dialog', { name: 'Card full view' });
    await expect(fv).toBeVisible();
    const b = (await fv.getByRole('button', { name: /^Select/ }).boundingBox())!;
    await alex.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
    await alex.mouse.down();
    await alex.mouse.move(b.x + b.width / 2, b.y + b.height / 2 - 30, { steps: 4 });
    await alex.mouse.up();
    const ring = alex.getByRole('menu', { name: 'Card actions' });
    await expect(ring.getByRole('menuitem')).toHaveText([
      'Select',
      'Flip',
      'Rotate',
      'Point',
      'Place marker',
    ]);
    await ring.getByRole('menuitem', { name: 'Place marker' }).click();
    await expect(placer).toBeVisible();
  };
  const sample = async () => {
    const c = (await placer.getByTestId('marker-card').locator('.card').boundingBox())!;
    const m = (await placer.getByTestId('mover').boundingBox())!;
    expect(m.x).toBeGreaterThanOrEqual(c.x - 0.5);
    expect(m.x + m.width).toBeLessThanOrEqual(c.x + c.width + 0.5);
    expect(m.y + m.height).toBeLessThanOrEqual(c.y + c.height + 0.5);
    return { c, x: (m.x + m.width / 2 - c.x) / c.width, y: (m.y + m.height / 2 - c.y) / c.height };
  };
  const closeFv = () => alex.getByRole('button', { name: 'Close full view' }).click();

  // drag the sample marker to the bottom-left corner and save: both players see it there, and it is logged
  await openPlacer();
  const { c } = await sample();
  await alex.mouse.move(c.x + c.width / 2, c.y + c.height / 2);
  await alex.mouse.down();
  await alex.mouse.move(c.x + c.width * 0.3, c.y + c.height * 0.7, { steps: 5 });
  await alex.mouse.move(c.x + 4, c.y + c.height - 4, { steps: 5 });
  await alex.mouse.up();
  const dragged = await sample();
  expect(dragged.x).toBeLessThan(0.2);
  expect(dragged.y).toBeGreaterThan(0.85);
  await placer.getByRole('button', { name: 'Save' }).click();
  await expect(placer).toHaveCount(0);
  await closeFv();
  for (const p of [alex, sam]) {
    await expect.poll(async () => (await where(p)).y).toBeGreaterThan(0.85);
    expect((await where(p)).x).toBeLessThan(0.3);
  }
  await sam.getByRole('button', { name: 'Log', exact: true }).click();
  await expect(
    sam.getByRole('region', { name: 'log panel' }).getByText('Alex moved the Standard 52 markers'),
  ).toBeVisible();

  // a tap moves the sample marker to that spot, kept inside the card; Cancel leaves the deck's markers alone
  await openPlacer();
  const s0 = await sample();
  await alex.mouse.click(s0.c.x + s0.c.width - 2, s0.c.y + s0.c.height / 2);
  const tapped = await sample();
  expect(tapped.x).toBeGreaterThan(0.8);
  expect(tapped.y).toBeGreaterThan(0.4);
  expect(tapped.y).toBeLessThan(0.6);
  await placer.getByRole('button', { name: 'Cancel' }).click();
  await closeFv();
  expect((await where(alex)).y).toBeGreaterThan(0.85);

  // Reset to corner, then Save: back at the top left for everyone
  await openPlacer();
  await placer.getByRole('button', { name: 'Reset to corner' }).click();
  expect((await sample()).y).toBeLessThan(0.2);
  await placer.getByRole('button', { name: 'Save' }).click();
  await closeFv();
  await sam.getByRole('button', { name: 'Close panel' }).click();
  for (const p of [alex, sam]) await expect.poll(async () => (await where(p)).y).toBeLessThan(0.2);
  await Promise.all([c1.close(), c2.close()]);
});

test('turn-pill-markers: the collapsed turn pill shows who plays now and next, and they move with Next (phone)', async ({
  browser,
}) => {
  const { ctx: c1, page: dave } = await newPlayer(browser, 'Dave', PHONE);
  const { ctx: c2, page: sam } = await newPlayer(browser, 'Sam', PHONE);
  const { ctx: c3, page: jo } = await newPlayer(browser, 'Jo', PHONE);
  await createTable(dave, 'Pill marks', { deck: 'builtin-standard-52' });
  await joinTable(sam, 'Pill marks');
  await joinTable(jo, 'Pill marks');
  await dave.getByTestId('mode-chip').click();
  await dave.getByRole('button', { name: 'Switch' }).click();
  await expect(dave.getByTestId('turn-bar')).toHaveText(/your turn/);
  // header visible: no markers
  await expect(dave.getByTestId('pill-now')).toHaveCount(0);
  for (const p of [dave, sam, jo]) await p.getByRole('button', { name: 'Hide players and areas' }).click();
  const pill = (p: Page) => p.getByTestId('mode-chip');
  // turn order follows the seats: Dave, then Sam, then Jo
  await expect(pill(dave)).toHaveText('DNextS');
  await expect(pill(sam)).toHaveText("DDave's turnS");
  await expect(pill(sam)).toHaveAttribute('aria-label', "Dave's turn, then you. Hold to switch to real-time");
  await expect(pill(dave)).toHaveAttribute(
    'aria-label',
    'Next: Sam plays after you. Hold to switch to real-time',
  );
  // the markers are set into the pill and the header's controls stay on screen
  const vw = dave.viewportSize()!.width;
  for (const name of ['Show players and areas', 'Table settings']) {
    const b = (await dave.getByRole('button', { name }).boundingBox())!;
    expect(b.x + b.width).toBeLessThanOrEqual(vw);
  }
  const pb = (await pill(dave).boundingBox())!;
  for (const id of ['pill-now', 'pill-next']) {
    const m = (await dave.getByTestId(id).boundingBox())!;
    expect(m.x).toBeGreaterThanOrEqual(pb.x);
    expect(m.x + m.width).toBeLessThanOrEqual(pb.x + pb.width);
    expect(m.y).toBeGreaterThanOrEqual(pb.y);
    expect(m.y + m.height).toBeLessThanOrEqual(pb.y + pb.height);
  }
  // Next moves both markers for everyone
  await pill(dave).click();
  await expect(pill(sam)).toHaveText('SNextJ');
  await expect(pill(dave)).toHaveText("SSam's turnJ");
  await expect(pill(jo)).toHaveText("SSam's turnJ");
  await Promise.all([c1.close(), c2.close(), c3.close()]);
});
