import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { recordSetup, expandSetup, SetupContentSchema } from '@vct/shared';
import { api, startServer, Client, until, type TestServer } from './harness.js';
import { tableWith } from './fixtures.js';

let srv: TestServer;
beforeEach(async () => (srv = await startServer({ rate: { perSecond: 500, burst: 500 } })));
afterEach(async () => srv.stop());

const card = (text: string) => ({ custom: { text } });
/** Replaces the player's private cards (the starter card included) with these. */
async function cards(c: Client, ...texts: string[]) {
  const deck = (await api(srv, 'GET', '/api/private-deck', undefined, c.token)).data;
  for (const x of deck.cards) await api(srv, 'DELETE', `/api/private-deck/cards/${x.id}?confirm=1`, undefined, c.token);
  for (const t of texts) await api(srv, 'POST', '/api/private-deck/cards', card(t), c.token);
}
async function makeSetup(c: Client, content: any) {
  const s = (await api(srv, 'POST', '/api/setups', { name: content.name }, c.token)).data;
  const saved = await api(srv, 'POST', `/api/setups/${s.id}/save`, { content }, c.token);
  if (saved.status !== 200) throw new Error(JSON.stringify(saved.data));
  return s.id as string;
}
async function addGuest(tid: string, host: Client, name: string) {
  const r = await fetch(`${srv.url}/api/tables/${tid}/guests`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', authorization: `Bearer ${host.token}` },
    body: JSON.stringify({ name, color: '#aa3355' }),
  });
  return (await r.json()) as any;
}
const withPrivate = {
  name: 'With private',
  players: { min: 1, max: 6 },
  slots: [{ id: 's1', label: 'Deck', defaultDeckId: 'builtin-standard-52' }],
  homes: { s1: 'stock' },
  zones: [
    { key: 'stock', name: 'Stock', layout: 'pile' },
    { key: 'pv', name: 'Private cards', layout: 'pile', perSeat: true, private: true },
  ],
  counters: [],
  areas: [
    { name: 'Main', zones: [{ key: 'stock' }, { key: 'pv', copies: 'all' }] },
    { name: 'Private', zones: [{ key: 'pv', copies: 'all' }], private: true },
  ],
};
/** The names of the cards in this player's private pile (the server's state; the pile is face down). */
function pileOf(c: Client, who: Client) {
  const st = srv.app.tables.get(c.table!.id)!.state;
  const seat = st.seats.find((x) => x.playerId === who.id)!;
  const pile = st.zones[`${st.settings.privateGroup}:${seat.id}`];
  return pile.cards.map((id) => {
    const card = st.cards[id];
    return st.decks[card.deckId].defs.find((d) => d.id === card.defId)!.name;
  });
}
const room = (tid: string) => srv.app.tables.get(tid)!;
const privateOwners = (tid: string) =>
  Object.values(room(tid).state.decks)
    .filter((d) => d.private)
    .map((d) => d.ownerName)
    .sort();

describe('setup-private-cards', () => {
  it('a setup checks its private pile: one per-seat pile, dealt nothing', () => {
    const bad = (zone: any) =>
      expandSetup(SetupContentSchema.parse({ ...withPrivate, zones: [withPrivate.zones[0], { ...withPrivate.zones[1], ...zone }] }), {
        seats: [{ name: 'A' }],
        deckSizes: { s1: 52 },
      });
    const msg = '"Private cards" must be a per-seat Pile, Spread, Column or Free zone to hold private cards';
    expect(bad({ perSeat: false })).toMatchObject({ ok: false, message: msg });
    expect(bad({ layout: 'text' })).toMatchObject({ ok: false, message: msg });
    // private-zone-any-layout: any layout that holds cards
    for (const layout of ['spread', 'column', 'free']) expect(bad({ layout })).toMatchObject({ ok: true });
    expect(bad({ down: 2 })).toMatchObject({ ok: false });
    const ok = bad({});
    expect(ok.ok && ok.plan.zones.find((z) => z.key === 'pv')).toMatchObject({ perPlayer: true, private: true });
  });

  it('applying fills each seated player\'s pile; late joiners and guests get theirs; a new player in a seat never holds the last one\'s cards', async () => {
    const a = await Client.connect(srv, 'Alex');
    const d = await Client.connect(srv, 'Dave');
    const s = await Client.connect(srv, 'Sam');
    const tid = await tableWith(srv, a, [d, s], null);
    await cards(a);
    await cards(d, 'Yes', 'No');
    await cards(s, 'Wait');
    const setupId = await makeSetup(a, withPrivate);
    await a.req({ t: 'table.applySetup', tableId: tid, setupId });
    await until(() => [a, d, s].every((c) => c.table!.decks.filter((x) => x.private).length === 2));
    expect(room(tid).state.settings.privateGroup).toBeTruthy();
    expect(pileOf(d, d).sort()).toEqual(['No', 'Yes']);
    expect(pileOf(s, s)).toEqual(['Wait']);
    expect(pileOf(a, a)).toEqual([]); // Alex has no cards: the pile stays empty
    // the private area is the setup's, marked private; nothing extra was made
    expect(a.table!.areas.map((x) => x.name)).toEqual(['Main', 'Private']);
    expect(a.table!.areas[1].private).toBe(true);
    expect(a.table!.zones.some((z) => z.name === "Dave's cards")).toBe(false);

    // Alex makes cards later and pulls them in: they go to the setup's pile
    await cards(a, 'Mine');
    await a.req({ t: 'table.pullPrivate', tableId: tid });
    await until(() => pileOf(a, a).length === 1);

    // Kim joins later with a brand-new deck: her pile fills with the starter card on its own
    const k = await Client.connect(srv, 'Kim');
    await k.req({ t: 'table.join', tableId: tid });
    await until(() => !!k.table && pileOf(k, k).length === 1);
    expect(pileOf(k, k)).toEqual(['Make it yours']);
    // a returning player is not pulled in twice
    await k.req({ t: 'table.leave', tableId: tid });
    await until(() => !a.table!.seats.some((x) => x.playerId === k.id));
    expect(privateOwners(tid)).toContain('Kim'); // her cards stay when she leaves
    await k.req({ t: 'table.join', tableId: tid });
    await until(() => !!a.table!.seats.find((x) => x.playerId === k.id));
    expect(privateOwners(tid).filter((n) => n === 'Kim')).toHaveLength(1);
    await k.req({ t: 'table.leave', tableId: tid });
    await until(() => !a.table!.seats.some((x) => x.playerId === k.id));

    // Lee takes Kim's seat: Kim's cards leave it, and Lee's arrive
    const lee = await Client.connect(srv, 'Lee');
    await cards(lee, 'Lee card');
    const kimSeat = room(tid).state.vacated.find((v) => v.playerId === k.id)!.seatId;
    await lee.req({ t: 'table.join', tableId: tid, seatId: kimSeat });
    await until(() => !!lee.table && pileOf(lee, lee).length === 1);
    expect(pileOf(lee, lee)).toEqual(['Lee card']);
    expect(privateOwners(tid)).not.toContain('Kim');

    // a guest on Alex's phone gets a pile with the starter card; removing the guest removes their cards
    const g = await addGuest(tid, a, 'Gus');
    await until(() => privateOwners(tid).includes('Gus'));
    const st = room(tid).state;
    const gSeat = st.seats.find((x) => x.playerId === g.player.id)!;
    const gPile = st.zones[`${st.settings.privateGroup}:${gSeat.id}`];
    expect(gPile.cards).toHaveLength(1);
    await fetch(`${srv.url}/api/tables/${tid}/guests/${g.player.id}`, { method: 'DELETE', headers: { authorization: `Bearer ${a.token}` } });
    await until(() => !privateOwners(tid).includes('Gus'));

    // a setup without a private pile clears it
    const plain = await makeSetup(a, { ...withPrivate, name: 'Plain', zones: [withPrivate.zones[0]], areas: undefined });
    await a.req({ t: 'table.applySetup', tableId: tid, setupId: plain });
    await until(() => a.table!.lastSetup?.id === plain);
    expect(room(tid).state.settings.privateGroup).toBeUndefined();
    expect(privateOwners(tid)).toEqual([]);
  });

  it('saving a table: no slot for private decks; one private pile in a Private area; areas that showed the piles show it', async () => {
    const a = await Client.connect(srv, 'Alex');
    const d = await Client.connect(srv, 'Dave');
    const s = await Client.connect(srv, 'Sam');
    const tid = await tableWith(srv, a, [d, s]);
    await cards(d, 'Yes', 'No');
    await cards(s, 'Wait');
    await d.req({ t: 'table.pullPrivate', tableId: tid });
    await s.req({ t: 'table.pullPrivate', tableId: tid });
    await until(() => a.table!.decks.filter((x) => x.private).length === 2);
    // Main also shows the private pile, each player's own (the viewed player's copy)
    const st = room(tid).state;
    const davePile = Object.values(st.zones).find((z) => z.group === st.settings.privateGroup)!;
    room(tid).apply({ type: 'slotAdd', area: st.areas[0].id, zone: davePile.id, copies: 'viewed' }, null);
    const before = recordSetup(room(tid).state, { name: 'Saved' });
    expect(before.slots.map((x) => x.label)).toEqual(['Standard']);
    const priv = before.zones.filter((z) => z.private);
    expect(priv).toHaveLength(1);
    expect(priv[0]).toMatchObject({ name: 'Private cards', layout: 'pile', perSeat: true, down: 0, up: 0 });
    expect(before.zones.some((z) => z.name.includes("'s cards"))).toBe(false);
    const areas = before.areas!;
    expect(areas.at(-1)).toEqual({ name: 'Private', zones: [{ key: priv[0].key, copies: 'all' }], private: true });
    expect(areas[0].zones).toContainEqual({ key: priv[0].key });

    // applied again, it fills the piles; saved again, it records the same pile
    const id = await makeSetup(a, before);
    await a.req({ t: 'table.applySetup', tableId: tid, setupId: id, slots: { s1: 'builtin-standard-52' } });
    // Alex's new deck has the starter card, so three piles fill
    await until(() => a.table!.lastSetup?.id === id && a.table!.decks.filter((x) => x.private).length === 3);
    expect(pileOf(a, d).length).toBe(2);
    const again = recordSetup(room(tid).state, { name: 'Again' });
    expect(again.zones.filter((z) => z.private)).toHaveLength(1);
    expect(again.slots).toHaveLength(1);
    expect(again.areas!.map((x) => x.name)).toEqual(areas.map((x) => x.name));
  });

  it('kicking with withPrivate takes the player\'s private cards off the table; without it they stay', async () => {
    const a = await Client.connect(srv, 'Alex');
    const d = await Client.connect(srv, 'Dave');
    const s = await Client.connect(srv, 'Sam');
    const tid = await tableWith(srv, a, [d, s], null);
    await cards(a);
    await cards(d, 'Yes');
    await cards(s, 'Wait');
    await a.req({ t: 'table.applySetup', tableId: tid, setupId: await makeSetup(a, withPrivate) });
    await until(() => privateOwners(tid).length === 2);
    await a.req({ t: 'table.kick', tableId: tid, playerId: d.id, withPrivate: true });
    await until(() => !privateOwners(tid).includes('Dave'));
    await a.req({ t: 'table.kick', tableId: tid, playerId: s.id });
    await until(() => !room(tid).isParticipant(s.id));
    expect(privateOwners(tid)).toEqual(['Sam']);
  });
});
