import { describe, it, expect } from 'vitest';
import { ActionSchema, expandSetup, handZoneId, recordSetup, SetupContentSchema, ActionError, type AnyAction, type TableState } from '@vct/shared';
import { ALEX, SAM, setup, run, ctx, standardDeck, seqRng } from './helpers.js';

const content = (extra: Record<string, unknown> = {}) =>
  SetupContentSchema.parse({
    name: 'Mini',
    players: { min: 1, max: 4 },
    slots: [{ id: 's1', label: 'Deck', defaultDeckId: 'x' }],
    homes: { s1: 'stock' },
    zones: [
      { key: 'stock', name: 'Stock', layout: 'pile' },
      { key: 'p1', name: 'P1', layout: 'column', down: 2, up: 1 },
      { key: 'mine', name: '{name} pile', layout: 'pile', perSeat: true, up: 1 },
    ],
    hands: { count: 5 },
    counters: [{ label: '{name} score', value: 0, perSeat: true }, { label: 'Round', value: 1 }],
    ...extra,
  });

function applyAction(s: TableState, c = content()): AnyAction {
  const seated = s.seats.filter((x) => x.playerId);
  const r = expandSetup(c, { seats: seated.map((x) => ({ name: x.name })), deckSizes: { s1: 52 } });
  if (!r.ok) throw new Error(r.message);
  return { type: 'applySetup', setup: { id: 'set1', versionId: 'v1', name: c.name }, decks: [{ slot: 's1', deck: { ...standardDeck('tdS'), homeZoneId: '' } }], plan: r.plan };
}
const shared = (s: TableState) => s.zoneOrder.filter((id) => s.zones[id].kind === 'shared').map((id) => s.zones[id]);
const byName = (s: TableState, n: string) => shared(s).find((z) => z.name === n)!;
const faces = (s: TableState, zid: string) => s.zones[zid].cards.map((c) => (s.cards[c].faceUp ? 'up' : 'down'));

describe('applySetup (table-setups 2.1)', () => {
  it('replaces zones, cards and counters; keeps seats, players and the log', () => {
    const { eng } = setup([SAM]);
    let s = run(eng.state, { type: 'counterAdd', label: 'Old', value: 3 }, ALEX.playerId).state;
    const logBefore = s.log.length;
    const seatsBefore = structuredClone(s.seats);
    s = run(s, applyAction(s), ALEX.playerId).state;
    expect(shared(s).map((z) => z.name)).toEqual(['Stock', 'P1']);
    // per-player-zones: the per-seat "{name} pile" is one per-player zone with a copy per seat
    const piles = s.zoneOrder.map((id) => s.zones[id]).filter((z) => z.kind === 'player');
    expect(piles.map((z) => [z.name, z.seatId])).toEqual(s.seats.filter((x) => x.playerId).map((x) => ['pile', x.id]));
    for (const z of piles) expect(faces(s, z.id)).toEqual(['up']);
    expect(s.seats).toEqual(seatsBefore);
    expect(s.log.length).toBe(logBefore + 1);
    expect(s.log.at(-1)!.text).toBe('Alex applied Mini');
    expect(s.counters.map((c) => [c.label, c.value])).toEqual([['Alex score', 0], ['Sam score', 0], ['Round', 1]]);
    expect(Object.keys(s.decks)).toEqual(['tdS']);
    expect(s.lastSetup).toEqual({ id: 'set1', versionId: 'v1', name: 'Mini' });
    // counts and faces as planned
    expect(faces(s, byName(s, 'P1').id)).toEqual(['down', 'down', 'up']);
    for (const seat of s.seats.filter((x) => x.playerId)) expect(s.zones[handZoneId(seat.id)].cards).toHaveLength(5);
    const total = Object.values(s.zones).reduce((t, z) => t + z.cards.length, 0);
    expect(total).toBe(52);
    expect(s.zones[byName(s, 'Stock').id].cards).toHaveLength(52 - 3 - 2 - 10);
    expect(Object.keys(s.cards)).toHaveLength(52);
  });

  it('two applies give the same counts with a different deal', () => {
    const { eng } = setup([SAM]);
    const a = run(eng.state, applyAction(eng.state), ALEX.playerId, { rng: seqRng([5, 17, 3, 41, 8]) }).state;
    const b = run(eng.state, applyAction(eng.state), ALEX.playerId, { rng: seqRng([9, 2, 33, 1, 27]) }).state;
    expect(a.zones[byName(a, 'P1').id].cards).toHaveLength(3);
    expect(b.zones[byName(b, 'P1').id].cards).toHaveLength(3);
    expect(a.zones[byName(a, 'P1').id].cards).not.toEqual(b.zones[byName(b, 'P1').id].cards);
  });

  it('a fixed deal places exactly the recorded cards', () => {
    const { eng } = setup([]);
    const c = content({
      players: { min: 1, max: 1 },
      zones: [
        { key: 'stock', name: 'Stock', layout: 'pile' },
        { key: 'p1', name: 'P1', layout: 'column' },
      ],
      hands: undefined,
      counters: [],
      fixed: {
        players: 1,
        deckVersions: {},
        zones: { p1: [{ slot: 's1', defId: 'KH', copyNo: 1, faceUp: false }, { slot: 's1', defId: 'AS', copyNo: 1, faceUp: true }] },
        hands: [[{ slot: 's1', defId: '2C', copyNo: 1, faceUp: false }]],
      },
    });
    const s = run(eng.state, applyAction(eng.state, c), ALEX.playerId).state;
    expect(s.zones[byName(s, 'P1').id].cards).toEqual(['tdS:KH:1', 'tdS:AS:1']);
    expect(faces(s, byName(s, 'P1').id)).toEqual(['down', 'up']);
    expect(s.zones[handZoneId(s.seats[0].id)].cards).toEqual(['tdS:2C:1']);
    expect(s.zones[byName(s, 'Stock').id].cards).toHaveLength(49);
  });

  it('only the host can apply; undo restores the previous table', () => {
    const { eng } = setup([SAM]);
    expect(() => run(eng.state, applyAction(eng.state), SAM.playerId)).toThrow(ActionError);
    const before = structuredClone(eng.state);
    eng.dispatch(applyAction(eng.state), ALEX.playerId, ctx({ now: 1000 }));
    expect(eng.state.lastSetup?.name).toBe('Mini');
    eng.dispatch({ type: 'undo' }, ALEX.playerId, ctx({ now: 2000 }));
    expect(eng.state.zones).toEqual(before.zones);
    expect(eng.state.cards).toEqual(before.cards);
    expect(eng.state.counters).toEqual(before.counters);
    expect(eng.state.lastSetup).toBeUndefined();
  });

  it('replaying the same action with the same randomness gives the same state', () => {
    const { eng } = setup([SAM]);
    const act = applyAction(eng.state);
    const a = run(eng.state, act, ALEX.playerId, { rng: seqRng([4, 11, 29]) }).state;
    const b = run(eng.state, act, ALEX.playerId, { rng: seqRng([4, 11, 29]) }).state;
    expect(b.zones).toEqual(a.zones);
    expect(b.cards).toEqual(a.cards);
  });
});

describe('collapsible-hands: the hand view', () => {
  it('the host sets the table default; a recorded setup keeps it; applying sets it, Open when the setup has none', () => {
    const { eng } = setup([SAM]);
    let s = run(eng.state, { type: 'settings', handView: 'auto' }, ALEX.playerId).state;
    expect(s.settings.handView).toBe('auto');
    expect(() => run(s, { type: 'settings', handView: 'open' }, SAM.playerId)).toThrow(ActionError);
    const c = recordSetup(s, { name: 'Solo' });
    expect(c.handView).toBe('auto');
    s = run(s, { type: 'settings', handView: 'collapsed' }, ALEX.playerId).state;
    s = run(s, applyAction(s, content({ handView: 'auto' })), ALEX.playerId).state;
    expect(s.settings.handView).toBe('auto');
    s = run(s, applyAction(s), ALEX.playerId).state;
    expect(s.settings.handView).toBe('open');
  });
});

describe('draw-count: the default draw count', () => {
  it('the host sets it (1 to 20); a recorded setup keeps it; applying sets it, 1 when the setup has none', () => {
    const { eng } = setup([SAM]);
    let s = run(eng.state, { type: 'settings', drawCount: 2 }, ALEX.playerId).state;
    expect(s.settings.drawCount).toBe(2);
    expect(() => run(s, { type: 'settings', drawCount: 3 }, SAM.playerId)).toThrow(ActionError);
    expect(ActionSchema.safeParse({ type: 'settings', drawCount: 21 }).success).toBe(false);
    expect(ActionSchema.safeParse({ type: 'settings', drawCount: 0 }).success).toBe(false);
    const c = recordSetup(s, { name: 'Deal' });
    expect(c.drawCount).toBe(2);
    s = run(s, { type: 'settings', drawCount: 1 }, ALEX.playerId).state;
    expect(s.settings.drawCount).toBeUndefined();
    expect(recordSetup(s, { name: 'One' }).drawCount).toBeUndefined();
    s = run(s, applyAction(s, content({ drawCount: 2 })), ALEX.playerId).state;
    expect(s.settings.drawCount).toBe(2);
    s = run(s, { type: 'settings', drawCount: 3 }, ALEX.playerId).state;
    s = run(s, applyAction(s), ALEX.playerId).state;
    expect(s.settings.drawCount).toBeUndefined();
  });
});

describe('in-place-drop: the Drop spot setting', () => {
  it('zoneAdd and zoneUpdate set and clear drop; a recorded setup keeps it and applying it restores it', () => {
    const { eng } = setup([SAM]);
    let s = run(eng.state, { type: 'zoneAdd', name: 'Row', layout: 'spread', drop: 'inplace' }, ALEX.playerId).state;
    expect(byName(s, 'Row').drop).toBe('inplace');
    s = run(s, { type: 'zoneUpdate', zone: byName(s, 'Row').id, drop: 'lens' }, ALEX.playerId).state;
    expect(byName(s, 'Row').drop).toBe('lens');
    s = run(s, { type: 'zoneUpdate', zone: byName(s, 'Row').id, drop: null }, ALEX.playerId).state;
    expect(byName(s, 'Row').drop).toBeUndefined();
    s = run(s, { type: 'zoneUpdate', zone: byName(s, 'Row').id, drop: 'inplace' }, ALEX.playerId).state;
    const c = recordSetup(s, { name: 'Drops' });
    expect(c.zones.find((z) => z.name === 'Row')).toMatchObject({ drop: 'inplace' });
    s = run(s, applyAction(s, SetupContentSchema.parse({ ...c, homes: c.homes })), ALEX.playerId).state;
    expect(byName(s, 'Row').drop).toBe('inplace');
  });
});

describe('setup-areas: areas carried by a setup', () => {
  const withAreas = () =>
    content({
      areas: [
        { name: 'Main', zones: [{ key: 'stock' }, { key: 'mine' }] },
        { name: 'Everyone', zones: [{ key: 'mine', copies: 'all', as: 'zones' }, { key: 'p1' }] },
        { name: 'First', zones: [{ key: 'mine', copies: 0 }] },
      ],
    });

  it('applying builds every area with copies and Show as; unplaced zones join the first area', () => {
    const { eng } = setup([SAM]);
    const s = run(eng.state, applyAction(eng.state, withAreas()), ALEX.playerId).state;
    const pile = s.zoneOrder.map((id) => s.zones[id]).find((z) => z.kind === 'player')!.group!;
    const first = s.seats.filter((x) => x.playerId)[0];
    expect(s.areas.map((a) => a.name)).toEqual(['Main', 'Everyone', 'First']);
    expect(s.areas[0].slots).toEqual([byName(s, 'Stock').id, pile]);
    expect(s.areas[1].slots).toEqual([`${pile}:*`, byName(s, 'P1').id]);
    expect(s.areas[1].asZones).toEqual([`${pile}:*`]);
    expect(s.areas[2].slots).toEqual([`${pile}:${first.id}`]);
  });

  it('a zone in no area lands in the first area', () => {
    const { eng } = setup([SAM]);
    const s = run(eng.state, applyAction(eng.state, content({ areas: [{ name: 'A', zones: [{ key: 'stock' }] }, { name: 'B', zones: [{ key: 'p1' }] }] })), ALEX.playerId).state;
    const pile = s.zoneOrder.map((id) => s.zones[id]).find((z) => z.kind === 'player')!.group!;
    expect(s.areas[0].slots).toEqual([byName(s, 'Stock').id, pile]);
    expect(s.areas[1].slots).toEqual([byName(s, 'P1').id]);
  });

  it('recording keeps areas, copies and Show as, and round-trips', () => {
    const { eng } = setup([SAM]);
    const s = run(eng.state, applyAction(eng.state, withAreas()), ALEX.playerId).state;
    const c = recordSetup(s, { name: 'Again' });
    const key = (n: string) => c.zones.find((z) => z.name === n)!.key;
    expect(c.areas).toEqual([
      { name: 'Main', zones: [{ key: key('Stock') }, { key: key('pile') }] },
      { name: 'Everyone', zones: [{ key: key('pile'), copies: 'all', as: 'zones' }, { key: key('P1') }] },
      { name: 'First', zones: [{ key: key('pile'), copies: 0 }] },
    ]);
    const parsed = SetupContentSchema.parse(c);
    const t = run(s, applyAction(s, parsed), ALEX.playerId).state;
    expect(recordSetup(t, { name: 'Again' }).areas).toEqual(c.areas);
  });

  it('an older setup without areas gives one Main with every zone; a seat past the players falls back to the viewed copy', () => {
    const { eng } = setup([SAM]);
    let s = run(eng.state, applyAction(eng.state), ALEX.playerId).state;
    const pile = s.zoneOrder.map((id) => s.zones[id]).find((z) => z.kind === 'player')!.group!;
    expect(s.areas.map((a) => a.name)).toEqual(['Main']);
    expect(s.areas[0].slots).toEqual([byName(s, 'Stock').id, byName(s, 'P1').id, pile]);
    s = run(s, applyAction(s, content({ areas: [{ name: 'Main', zones: [{ key: 'mine', copies: 7 }] }] })), ALEX.playerId).state;
    expect(s.areas[0].slots[0]).toBe(s.zoneOrder.map((id) => s.zones[id]).find((z) => z.kind === 'player')!.group);
  });

  it('checks area zones', () => {
    const bad = (areas: unknown) => expandSetup(SetupContentSchema.parse({ ...withAreas(), areas }), { seats: [{ name: 'A' }], deckSizes: { s1: 52 } });
    expect(bad([{ name: 'X', zones: [{ key: 'nope' }] }]).ok).toBe(false);
    expect(bad([{ name: 'X', zones: [{ key: 'stock', copies: 'all' }] }]).ok).toBe(false);
    expect(bad([{ name: 'X', zones: [{ key: 'stock' }, { key: 'stock' }] }]).ok).toBe(false);
    expect(bad([{ name: 'X', zones: [{ key: 'mine' }, { key: 'mine', copies: 0 }] }]).ok).toBe(true);
  });
});
