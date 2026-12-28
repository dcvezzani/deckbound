import { test, expect, type Page } from '@playwright/test';
import sharp from 'sharp';
import { newPlayer, createTable, joinTable } from './helpers';

/** A deck "Loot" with its own back image; returns the deck id and the back image id. */
async function lootDeck(page: Page) {
  const png = await sharp({ create: { width: 250, height: 350, channels: 3, background: '#2266aa' } })
    .png()
    .toBuffer();
  return page.evaluate(async (b64) => {
    const auth = { authorization: `Bearer ${sessionStorage.getItem('vct.token')}` };
    const fd = new FormData();
    fd.append(
      'file',
      new Blob([Uint8Array.from(atob(b64), (c) => c.charCodeAt(0))], { type: 'image/png' }),
      'back.png',
    );
    const back = (await (await fetch('/api/images', { method: 'POST', headers: auth, body: fd })).json())
      .id as string;
    const h = { ...auth, 'content-type': 'application/json' };
    const d = await (
      await fetch('/api/decks', { method: 'POST', headers: h, body: JSON.stringify({ name: 'Loot' }) })
    ).json();
    const cards = ['Ship 1', 'Ship 2', 'Ship 3', 'Ship 4', 'Ship 5', 'Ship 6'].map((name, i) => ({
      id: `c${i}`,
      name,
      count: 1,
      metadata: {},
    }));
    await fetch(`/api/decks/${d.id}/save`, {
      method: 'POST',
      headers: h,
      body: JSON.stringify({ content: { name: 'Loot', propertyTemplate: [], backImageId: back, cards } }),
    });
    return { deck: d.id as string, back };
  }, png.toString('base64'));
}

/** Records every flight as it starts: what its sides show. */
async function recordFlights(page: Page) {
  await page.evaluate(() => {
    const w = window as unknown as { flights: { turn: boolean; sides: string[] }[] };
    w.flights = [];
    new MutationObserver((ms) => {
      for (const m of ms)
        for (const n of m.addedNodes)
          if (n instanceof HTMLElement && n.classList.contains('dk-flight')) {
            const turn = n.querySelector('.dk-flight-turn');
            const sides = [...(turn ?? n).children].map((c) =>
              c.querySelector('.gen-back')
                ? 'striped'
                : c.classList.contains('face') || c.querySelector('.card.face')
                  ? 'face'
                  : `back:${c.querySelector('img')?.getAttribute('src') ?? ''}`,
            );
            w.flights.push({ turn: !!turn, sides });
          }
    }).observe(document.body, { childList: true });
  });
}
const flights = (page: Page) =>
  page.evaluate(() => (window as unknown as { flights: { turn: boolean; sides: string[] }[] }).flights);

async function dealTwoEach(page: Page) {
  await page.getByTestId('pile-Loot').click();
  await page.getByRole('button', { name: 'Deal…' }).click();
  await page.locator('#dk-deal').fill('2');
  await page.getByRole('button', { name: 'Deal', exact: true }).click();
}
async function gather(page: Page) {
  await page.getByTestId('pile-Loot').click();
  await page.getByRole('button', { name: 'Gather all cards here' }).click();
}

test("card-flight-looks: flying cards show the deck's back; Landing look vs Flip mid-flight; the choice is kept", async ({
  browser,
}) => {
  test.setTimeout(90_000);
  const { ctx: c1, page: dave } = await newPlayer(browser, 'Dave');
  const { ctx: c2, page: juv } = await newPlayer(browser, 'Juventa');
  const { deck, back } = await lootDeck(dave);
  await createTable(dave, 'Flights', { deck });
  await joinTable(juv, 'Flights');
  await dealTwoEach(dave);
  await expect(dave.getByTestId('row-hand').locator('[data-h]')).toHaveCount(2);

  // Landing look (default): Dave's face-up hand cards and Juventa's hidden ones all fly as the Loot back
  await recordFlights(dave);
  await gather(dave);
  await expect.poll(async () => (await flights(dave)).length).toBeGreaterThanOrEqual(3);
  let f = await flights(dave);
  expect(
    f.every(
      (x) => !x.turn && x.sides.length === 1 && x.sides[0].startsWith('back:') && x.sides[0].includes(back),
    ),
  ).toBe(true);

  // Juventa's screen: Dave's cards from his chip show the Loot back, never the striped one
  // (checked on the deal back out below)
  await recordFlights(juv);

  // Dave chooses Flip mid-flight in the You sheet
  await dave.getByRole('button', { name: 'Back to lobby' }).click();
  await dave.getByRole('button', { name: 'Player menu' }).click();
  const you = dave.getByRole('dialog', { name: 'You' });
  await expect(you.getByRole('radio', { name: /Landing look/ })).toBeChecked();
  await you.getByRole('radio', { name: /Flip mid-flight/ }).check();
  await expect(dave.getByText('Card flights: Flip mid-flight')).toBeVisible();
  // kept after a reload (saved with the player)
  await dave.reload();
  await dave.getByRole('button', { name: 'Player menu' }).click();
  await expect(
    dave.getByRole('dialog', { name: 'You' }).getByRole('radio', { name: /Flip mid-flight/ }),
  ).toBeChecked();
  await dave.getByRole('dialog', { name: 'You' }).getByRole('button', { name: 'Close' }).click();
  await dave.getByRole('button', { name: 'Return to table' }).click();
  await expect(dave.getByTestId('pile-Loot')).toBeVisible();

  await dealTwoEach(dave);
  await expect(dave.getByTestId('row-hand').locator('[data-h]')).toHaveCount(2);
  // Juventa (Landing look): the cards dealt to Dave fly to his chip as the Loot back
  await expect.poll(async () => (await flights(juv)).length).toBeGreaterThanOrEqual(2);
  f = await flights(juv);
  expect(f.every((x) => !x.turn && x.sides.every((s) => s.startsWith('back:') && s.includes(back)))).toBe(
    true,
  );

  // Dave (Flip mid-flight): his face-up hand cards start face up and turn to the Loot back
  await recordFlights(dave);
  await gather(dave);
  await expect.poll(async () => (await flights(dave)).filter((x) => x.turn).length).toBeGreaterThanOrEqual(1);
  f = await flights(dave);
  const turning = f.filter((x) => x.turn);
  expect(turning.every((x) => x.sides[0] === 'face' && x.sides[1].includes(back))).toBe(true);
  // Juventa's cards from her chip were backs all the way: no turn, the Loot back
  expect(f.filter((x) => !x.turn).every((x) => x.sides[0].includes(back))).toBe(true);
  expect(f.some((x) => x.sides.includes('striped'))).toBe(false);
  await Promise.all([c1.close(), c2.close()]);
});
