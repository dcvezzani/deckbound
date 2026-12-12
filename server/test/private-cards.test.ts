import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { api, startServer, Client, until, type TestServer } from './harness.js';
import { tableWith } from './fixtures.js';

let srv: TestServer;
beforeEach(async () => (srv = await startServer({ rate: { perSecond: 200, burst: 200 } })));
afterEach(async () => srv.stop());

const yes = { custom: { text: 'Yes', textSize: 'half', ink: 'white', block: { color: '#2e9d4f', size: 'half' } } };
const no = { custom: { text: 'No', block: { color: '#c0392b', size: 'half' } } };
/** Dave's private deck as `c` sees it */
/** `who`'s copy of the per-player "Private cards" pile, as `c` sees the table. */
const pileOf = (c: Client, who: Client) => {
  const seat = c.table!.seats.find((x) => x.playerId === who.id);
  return c.table!.zones.find((z) => z.kind === 'player' && z.name === 'Private cards' && z.seatId === seat?.id);
};
const privateDeckOf = (c: Client) => c.table!.decks.find((d) => d.private && d.ownerName === 'Dave');
/** Deletes the starter card a new private deck comes with. */
async function dropStarter(token: string) {
  const deck = (await api(srv, 'GET', '/api/private-deck', undefined, token)).data;
  for (const c of deck.cards) await api(srv, 'DELETE', `/api/private-deck/cards/${c.id}?confirm=1`, undefined, token);
}

describe('private-cards: the deck', () => {
  it('one per player, made on first use and kept; new, edit, clone, delete; kept apart from ordinary decks', async () => {
    const d = await Client.connect(srv, 'Dave');
    const s = await Client.connect(srv, 'Sam');
    const first = await api(srv, 'GET', '/api/private-deck', undefined, d.token);
    expect(first.data).toMatchObject({ name: "Dave's cards", tables: [] });
    // private-starter-card: a new deck starts with one card showing off the maker
    expect(first.data.cards).toHaveLength(1);
    expect(first.data.cards[0]).toMatchObject({ name: 'Make it yours', count: 1, custom: { text: 'Make it\nyours', ink: 'white', block: { size: 'half', color: '#2e6fd1' } } });
    expect((await api(srv, 'GET', '/api/private-deck', undefined, d.token)).data.id).toBe(first.data.id);
    // deleted, it doesn't come back
    await dropStarter(d.token);
    expect((await api(srv, 'GET', '/api/private-deck', undefined, d.token)).data.cards).toEqual([]);

    let r = await api(srv, 'POST', '/api/private-deck/cards', yes, d.token);
    expect(r.data.cards).toHaveLength(1);
    expect(r.data.cards[0]).toMatchObject({ name: 'Yes', count: 1, custom: { text: 'Yes', ink: 'white', block: { color: '#2e9d4f' } } });
    const yid = r.data.cards[0].id;
    r = await api(srv, 'POST', '/api/private-deck/cards', no, d.token);
    r = await api(srv, 'POST', `/api/private-deck/cards/${yid}/clone`, undefined, d.token);
    expect(r.data.cards.map((c: any) => c.name)).toEqual(['Yes', 'Yes', 'No']);
    const copy = r.data.cards[1].id;
    r = await api(srv, 'PUT', `/api/private-deck/cards/${copy}`, { custom: { text: 'Maybe' } }, d.token);
    expect(r.data.cards.map((c: any) => c.name)).toEqual(['Yes', 'Maybe', 'No']);
    r = await api(srv, 'DELETE', `/api/private-deck/cards/${copy}`, undefined, d.token);
    expect(r.data.cards.map((c: any) => c.name)).toEqual(['Yes', 'No']);
    // a card needs text or a colour
    expect((await api(srv, 'POST', '/api/private-deck/cards', { custom: { text: '' } }, d.token)).status).toBe(400);
    // only the owner: Sam cannot reach Dave's cards (his own deck has only the starter card)
    expect((await api(srv, 'PUT', `/api/private-deck/cards/${yid}`, no, s.token)).status).toBe(404);
    expect((await api(srv, 'GET', '/api/private-deck', undefined, s.token)).data.cards.map((c: any) => c.name)).toEqual(['Make it yours']);

    // kept apart: not in My decks or the gallery; no sharing, cloning or archiving
    expect((await api(srv, 'GET', '/api/decks', undefined, d.token)).data.decks).toEqual([]);
    expect((await api(srv, 'GET', '/api/gallery')).data.total).toBe(0);
    const id = first.data.id;
    expect((await api(srv, 'PUT', `/api/decks/${id}/visibility`, { visibility: 'public' }, d.token)).status).toBe(409);
    expect((await api(srv, 'POST', `/api/decks/${id}/clone`, undefined, d.token)).status).toBe(409);
    expect((await api(srv, 'POST', `/api/decks/${id}/archive`, undefined, d.token)).status).toBe(409);
    expect((await api(srv, 'POST', `/api/decks/${id}/draft/ops`, { ops: [{ op: 'meta', name: 'x' }] }, d.token)).status).toBe(409);
    // kept across reconnects
    d.close();
    await d.open();
    expect((await api(srv, 'GET', '/api/private-deck', undefined, d.token)).data.cards).toHaveLength(2);
  });
});

describe('private-cards: at a table', () => {
  async function setup() {
    const a = await Client.connect(srv, 'Alex');
    const d = await Client.connect(srv, 'Dave');
    const s = await Client.connect(srv, 'Sam');
    const tid = await tableWith(srv, a, [d, s]);
    await dropStarter(d.token);
    await dropStarter(s.token);
    for (const c of [yes, no, { custom: { text: 'Wait' } }]) await api(srv, 'POST', '/api/private-deck/cards', c, d.token);
    return { a, d, s, tid };
  }

  it('pull in: the "Private" area once, one per-player pile; not twice; not when empty; not by spectators', async () => {
    const { a, d, s, tid } = await setup();
    expect(a.table!.decks.some((x) => x.private)).toBe(false);
    await d.req({ t: 'table.pullPrivate', tableId: tid });
    await until(() => !!s.table!.areas.find((x) => x.name === 'Private') && !!pileOf(s, d)?.cards.length);
    const pile = pileOf(s, d)!;
    expect(pile.cards).toHaveLength(3);
    const deck = privateDeckOf(d)!;
    expect(s.table!.decks.find((x) => x.id === deck.id)).toMatchObject({ private: true, ownerId: d.id, ownerName: 'Dave', homeZoneId: pile.id });
    expect(s.table!.log.at(-1)!.text).toBe('Dave pulled in private cards (3 cards)');
    expect(await d.reqErr({ t: 'table.pullPrivate', tableId: tid })).toMatchObject({ code: 'DECK_LOADED' });
    expect(await s.reqErr({ t: 'table.pullPrivate', tableId: tid })).toMatchObject({ code: 'NO_CARDS' });
    await api(srv, 'POST', '/api/private-deck/cards', yes, s.token);
    await s.req({ t: 'table.pullPrivate', tableId: tid });
    await until(() => pileOf(a, s)?.cards.length === 1);
    expect(a.table!.areas.filter((x) => x.name === 'Private')).toHaveLength(1);
    // the area shows every player's copy, by player
    const area = a.table!.areas.find((x) => x.name === 'Private')!;
    expect(area.slots).toEqual([`${pile.group}:*`]);
    expect(a.table!.zones.some((z) => z.name.endsWith("'s cards"))).toBe(false);
    const k = await Client.connect(srv, 'Kim');
    await k.req({ t: 'table.join', tableId: tid, spectate: true });
    await api(srv, 'POST', '/api/private-deck/cards', yes, k.token);
    // a brand-new player's deck already has the starter card to pull in
    const g = await Client.connect(srv, 'Gus');
    await g.req({ t: 'table.join', tableId: tid });
    // joining a plain table pulls nothing in: Gus's pile waits empty until he pulls in
    await until(() => !!g.table && !!pileOf(g, g));
    expect(pileOf(g, g)!.cards).toHaveLength(0);
    expect(g.table!.decks.some((x) => x.private && x.ownerId === g.id)).toBe(false);
    await g.req({ t: 'table.pullPrivate', tableId: tid });
    await until(() => pileOf(g, g)?.cards.length === 1);
    expect(await k.reqErr({ t: 'table.pullPrivate', tableId: tid })).toMatchObject({ code: 'SPECTATOR' });
  });

  it('live: an edit changes the card where it lies; new cards arrive in the pile; deleted ones leave (after a confirm)', async () => {
    const { a, d, s, tid } = await setup();
    await d.req({ t: 'table.pullPrivate', tableId: tid });
    await until(() => !!pileOf(s, d)?.cards.length && !!pileOf(d, d)?.cards.length);
    const pile = pileOf(d, d)!;
    // the pile is face down: play its first card face up and see which it is
    await d.act({ type: 'move', cards: [pile.cards[0].h], to: d.zone('Table').id, face: 'up' });
    await until(() => s.zone('Table').cards.length === 1);
    const wait = privateDeckOf(d)!.defs.find((x) => x.id === s.zone('Table').cards[0].def)!;

    await api(srv, 'PUT', `/api/private-deck/cards/${wait.id}`, { custom: { text: 'Wait for me' } }, d.token);
    await until(() => privateDeckOf(s)?.defs.find((x) => x.id === wait.id)?.name === 'Wait for me');
    expect(s.zone('Table').cards).toHaveLength(1);
    expect(s.zone('Table').cards[0]).toMatchObject({ def: wait.id, faceUp: true });
    expect(s.table!.log.at(-1)!.text).toBe('Dave updated private cards');

    await api(srv, 'POST', '/api/private-deck/cards', { custom: { block: { color: '#000000', size: 'full' } } }, d.token);
    await until(() => pileOf(s, d)!.cards.length === 3);
    expect(privateDeckOf(a)!.defs.map((x) => x.name)).toContain('Colour card');
    expect(privateDeckOf(a)!.defs.map((x) => x.name)).toContain('Wait for me');

    const out = await api(srv, 'DELETE', `/api/private-deck/cards/${wait.id}`, undefined, d.token);
    expect(out.data).toEqual({ confirm: true, tables: ['Test table'] });
    expect(s.zone('Table').cards).toHaveLength(1);
    await api(srv, 'DELETE', `/api/private-deck/cards/${wait.id}?confirm=1`, undefined, d.token);
    await until(() => s.zone('Table').cards.length === 0);
    expect(privateDeckOf(s)!.defs).toHaveLength(3);
  });

  it('remove: the owner or the host; not others; the pile stays empty and the area stays; cards stay when the owner leaves', async () => {
    const { a, d, s, tid } = await setup();
    await d.req({ t: 'table.pullPrivate', tableId: tid });
    await until(() => !!pileOf(a, d)?.cards.length && !!pileOf(d, d)?.cards.length);
    const deck = privateDeckOf(a)!;
    const h = pileOf(d, d)!.cards[0].h;
    await d.act({ type: 'move', cards: [h], to: d.zone('Table').id, face: 'up' });
    await until(() => a.zone('Table').cards.length === 1);
    expect((await s.act({ type: 'unloadDeck', deck: deck.id })) as any).toMatchObject({ ok: false });

    await d.req({ t: 'table.leave', tableId: tid });
    await until(() => !a.table!.seats.some((x) => x.playerId === d.id));
    expect(a.zone('Table').cards).toHaveLength(1);
    await a.act({ type: 'unloadDeck', deck: deck.id });
    await until(() => a.zone('Table').cards.length === 0);
    expect(a.table!.log.at(-1)!.text).toBe("Alex removed Dave's private cards from the table");
    expect(a.table!.areas.find((x) => x.name === 'Private')).toBeTruthy();
    expect(a.table!.zones.filter((z) => z.name === 'Private cards').every((z) => !z.cards.length)).toBe(true);
    expect(a.table!.decks.some((x) => x.private)).toBe(false);

    // the owner may remove their own; the deck itself is unchanged
    await d.req({ t: 'table.join', tableId: tid });
    await until(() => !!d.table);
    await d.req({ t: 'table.pullPrivate', tableId: tid });
    await until(() => !!pileOf(d, d)?.cards.length);
    await d.act({ type: 'unloadDeck', deck: privateDeckOf(d)!.id });
    await until(() => !d.table!.decks.some((x) => x.private));
    expect(d.table!.log.at(-1)!.text).toBe('Dave removed their private cards from the table');
    expect((await api(srv, 'GET', '/api/private-deck', undefined, d.token)).data.cards).toHaveLength(3);
  });
});
