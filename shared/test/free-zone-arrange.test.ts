import { describe, it, expect } from 'vitest';
import { ActionError, expandSetup, recordSetup, SetupContentSchema, type AnyAction, type TableState } from '@vct/shared';
import { ALEX, SAM, setup, run, standardDeck } from './helpers.js';

const shared = (s: TableState) => s.zoneOrder.filter((id) => s.zones[id].kind === 'shared').map((id) => s.zones[id]);
const byName = (s: TableState, n: string) => shared(s).find((z) => z.name === n)!;

function table() {
  const { eng, deckZone } = setup([SAM]);
  let s = run(eng.state, { type: 'zoneAdd', name: 'Pyramid', layout: 'free' }, ALEX.playerId).state;
  s = run(s, { type: 'zoneAdd', name: 'Row', layout: 'spread' }, ALEX.playerId).state;
  const cards = s.zones[deckZone].cards.slice(0, 3);
  return { s, deckZone, cards, free: byName(s, 'Pyramid').id, row: byName(s, 'Row').id };
}

describe('free-zone-arrange', () => {
  it('a move places each card at its own spot', () => {
    const { s: s0, cards, free } = table();
    const positions = { [cards[0]]: { x: 0.2, y: 0.3 }, [cards[1]]: { x: 0.5, y: 0.1 } };
    const s = run(s0, { type: 'move', cards: cards.slice(0, 2), to: free, positions }, ALEX.playerId).state;
    expect(s.zones[free].pos[cards[0]]).toEqual({ x: 0.2, y: 0.3 });
    expect(s.zones[free].pos[cards[1]]).toEqual({ x: 0.5, y: 0.1 });
  });

  it('without positions the cascade from pos is kept', () => {
    const { s: s0, cards, free } = table();
    const s = run(s0, { type: 'move', cards: cards.slice(0, 2), to: free, pos: { x: 0.2, y: 0.2 } }, ALEX.playerId).state;
    expect(s.zones[free].pos[cards[1]].x).toBeCloseTo(0.23);
  });

  it('arrangeCards sets the spots and logs one line', () => {
    const { s: s0, cards, free } = table();
    let s = run(s0, { type: 'move', cards, to: free }, ALEX.playerId).state;
    const positions = Object.fromEntries(cards.map((c, i) => [c, { x: 0.1 * (i + 1), y: 0.1 }]));
    s = run(s, { type: 'arrangeCards', cards, positions, verb: 'aligned' }, ALEX.playerId).state;
    expect(cards.map((c) => s.zones[free].pos[c].y)).toEqual([0.1, 0.1, 0.1]);
    expect(s.log.at(-1)!.text).toBe('Alex aligned 3 cards in Pyramid');
    s = run(s, { type: 'arrangeCards', cards, positions, verb: 'spaced' }, ALEX.playerId).state;
    expect(s.log.at(-1)!.text).toBe('Alex spaced 3 cards in Pyramid');
  });

  it('arrangeCards refuses cards outside one free zone', () => {
    const { s: s0, cards, free, row } = table();
    let s = run(s0, { type: 'move', cards: [cards[0]], to: free }, ALEX.playerId).state;
    s = run(s, { type: 'move', cards: [cards[1]], to: row }, ALEX.playerId).state;
    const positions = { [cards[0]]: { x: 0, y: 0 }, [cards[1]]: { x: 0, y: 0 } };
    expect(() => run(s, { type: 'arrangeCards', cards: cards.slice(0, 2), positions }, ALEX.playerId)).toThrow(ActionError);
    expect(() => run(s, { type: 'arrangeCards', cards: [cards[1]], positions }, ALEX.playerId)).toThrow(/one free zone/);
  });

  it('the Snap setting: set, cleared, only on free zones, kept by setups', () => {
    const { s: s0, free, row } = table();
    let s = run(s0, { type: 'zoneUpdate', zone: free, snap: 'grid' }, ALEX.playerId).state;
    expect(s.zones[free].snap).toBe('grid');
    s = run(s, { type: 'zoneUpdate', zone: free, snap: null }, ALEX.playerId).state;
    expect(s.zones[free].snap).toBeUndefined();
    s = run(s, { type: 'zoneUpdate', zone: row, snap: 'cards' }, ALEX.playerId).state;
    expect(s.zones[row].snap).toBeUndefined();
    s = run(s, { type: 'zoneAdd', name: 'Board', layout: 'free', snap: 'cards' }, ALEX.playerId).state;
    expect(byName(s, 'Board').snap).toBe('cards');
    s = run(s, { type: 'zoneUpdate', zone: free, snap: 'grid' }, ALEX.playerId).state;
    const c = recordSetup(s, { name: 'Snaps' });
    expect(c.zones.find((z) => z.name === 'Pyramid')).toMatchObject({ snap: 'grid' });
    const content = SetupContentSchema.parse(c);
    const seated = s.seats.filter((x) => x.playerId);
    const r = expandSetup(content, { seats: seated.map((x) => ({ name: x.name })), deckSizes: Object.fromEntries(content.slots.map((sl) => [sl.id, 52])) });
    if (!r.ok) throw new Error(r.message);
    const apply: AnyAction = {
      type: 'applySetup',
      setup: { id: 'set1', versionId: 'v1', name: content.name },
      decks: content.slots.map((sl) => ({ slot: sl.id, deck: { ...standardDeck('tdS' + sl.id), homeZoneId: '' } })),
      plan: r.plan,
    };
    s = run(s, apply, ALEX.playerId).state;
    expect(byName(s, 'Pyramid').snap).toBe('grid');
    expect(byName(s, 'Board').snap).toBe('cards');
  });
});
