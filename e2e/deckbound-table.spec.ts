import { test, expect, type Page } from '@playwright/test';
import { newPlayer, createTable, joinTable, PHONE } from './helpers';
import { line, settle, touchPath } from './table-helpers';

const hand = (p: Page) => p.getByTestId('row-hand').locator('[data-h]');
const center = async (p: Page, loc: ReturnType<Page['locator']>) => {
  const b = (await loc.boundingBox())!;
  return { x: b.x + b.width / 2, y: b.y + b.height / 2 };
};

async function deal(p: Page, n: number) {
  await p.getByTestId('pile-Standard 52').click();
  await p.locator('#dk-deal').fill(String(n));
  await p.getByRole('button', { name: 'Deal', exact: true }).click();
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

test('areas: one editor at a time with loud announcements; a dragged card reaches another area through the corner map', async ({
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
  await sam.getByRole('button', { name: 'Main', exact: true }).click();
  await sam.getByRole('button', { name: 'Edit', exact: true }).click();
  await sam.getByRole('button', { name: '+ Show a zone from another area' }).click();
  await sam.getByRole('button', { name: /Scores/ }).click();
  await sam.getByRole('button', { name: 'Done', exact: true }).first().click();
  await sam.getByLabel('New counter in Scores').fill('Round');
  await sam.getByRole('button', { name: 'Add', exact: true }).click();
  await sam.getByLabel('Increase Round').click();
  await alex.getByRole('button', { name: /^Characters/ }).click();
  await expect(alex.getByTestId('counter-Round')).toHaveText('1');

  // drag from Main: hold in a top corner, hold over Characters in the map, drop on Heroes
  await alex.getByRole('button', { name: 'Main', exact: true }).click();
  await deal(alex, 2);
  await expect(hand(alex)).toHaveCount(2);
  const c = await center(alex, hand(alex).first());
  await alex.mouse.move(c.x, c.y);
  await alex.mouse.down();
  await alex.mouse.move(c.x, c.y - 60, { steps: 6 });
  const corner = (await alex.locator('.dk-corner.r').boundingBox())!;
  await alex.mouse.move(corner.x + corner.width / 2, corner.y + corner.height / 2, { steps: 8 });
  await expect(alex.getByRole('dialog', { name: 'Area map' })).toBeVisible();
  await alex.mouse.move(
    ...(Object.values(await center(alex, alex.locator('[data-t^="area:"]', { hasText: 'Characters' }))) as [
      number,
      number,
    ]),
    { steps: 6 },
  );
  await expect(alex.getByRole('region', { name: 'Heroes' })).toBeVisible();
  await alex.mouse.move(
    ...(Object.values(await center(alex, alex.getByRole('region', { name: 'Heroes' }))) as [number, number]),
    { steps: 6 },
  );
  await alex.mouse.up();
  await expect(alex.getByTestId('row-Heroes').locator('[data-h]')).toHaveCount(1);
  await expect(hand(alex)).toHaveCount(1);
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
  await expect(alex.getByTestId('turn-bar')).toHaveText(/Your turn/);
  await alex.getByRole('button', { name: 'Next' }).click();
  await expect(sam.getByTestId('turn-bar')).toHaveText(/Your turn/);
  await expect(alex.getByTestId('turn-bar')).toHaveText(/Sam's turn/);
  // Alex holds his own chip to take the turn back
  await settle(alex);
  const chip = await center(alex, alex.getByTestId('seat-Alex'));
  await touchPath(alex, [chip], { holdMs: 750 });
  await expect(alex.getByRole('dialog', { name: 'Make it your turn?' })).toBeVisible();
  await alex.getByRole('button', { name: 'Make it their turn' }).click();
  await expect(sam.getByTestId('turn-bar')).toHaveText(/Alex's turn/);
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

test('card info: double tap, right-click, Info and Top card info open it; hidden cards reveal nothing; the card goes full screen', async ({
  browser,
}) => {
  const { ctx: c1, page: alex } = await newPlayer(browser, 'Alex');
  const { ctx: c2, page: sam } = await newPlayer(browser, 'Sam');
  await createTable(alex, 'Info table', { deck: 'builtin-standard-52' });
  await joinTable(sam, 'Info table');
  await deal(alex, 2);
  await expect(hand(alex)).toHaveCount(2);
  const info = alex.getByRole('dialog', { name: 'Card info' });

  // double tap a hand card: its name and copy show, and it stays unselected
  const first = hand(alex).first();
  const name = (await first.getAttribute('aria-label'))!;
  await first.dblclick();
  await expect(info).toBeVisible();
  await expect(info.getByRole('heading', { name })).toBeVisible();
  await expect(alex.getByTestId('copy-of')).toHaveText('Copy 1 of 1');
  await expect(alex.getByTestId('card-info')).toContainText('In your hand');
  // the card fills the screen and a tap returns
  await alex.getByRole('button', { name: 'Show the card full screen' }).click();
  await expect(alex.getByTestId('card-full')).toBeVisible();
  await alex.getByTestId('card-full').click();
  await expect(alex.getByTestId('card-full')).toHaveCount(0);
  await info.getByRole('button', { name: 'Close' }).click();
  await expect(alex.getByTestId('selection-count')).toHaveCount(0);

  // Info from the toolbar with one card selected
  await hand(alex).last().click();
  await alex.getByRole('toolbar', { name: 'Selection' }).getByRole('button', { name: 'Info' }).click();
  await expect(info).toBeVisible();
  await info.getByRole('button', { name: 'Close' }).click();

  // a card back in another player's hand: only its place
  await alex.getByTestId('seat-Sam').click();
  await alex.getByTestId('row-other-hand').locator('[data-h]').first().click({ button: 'right' });
  await expect(alex.getByTestId('hidden-info')).toHaveText("In Sam's hand");
  await expect(alex.getByTestId('copy-of')).toHaveCount(0);
  await info.getByRole('button', { name: 'Close' }).click();

  // Top card info on the face-down deck pile reveals nothing either
  await alex.getByTestId('pile-Standard 52').click();
  await alex.getByRole('button', { name: 'Top card info' }).click();
  await expect(alex.getByTestId('hidden-info')).toHaveText('Standard 52, card 1 of 48');
  await Promise.all([c1.close(), c2.close()]);
});
