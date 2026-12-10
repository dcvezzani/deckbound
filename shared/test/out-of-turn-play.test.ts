import { describe, it, expect } from 'vitest';
import { ActionError, expandSetup, recordSetup, SetupContentSchema, type TableState } from '@vct/shared';
import { ALEX, SAM, KIM, setup, run, ctx, hand, zoneByName } from './helpers.js';

const seatOf = (s: TableState, pid: string) => s.seats.find((x) => x.playerId === pid)!.id;

function table() {
  const { eng, deckZone } = setup([SAM, KIM]);
  eng.dispatch({ type: 'zoneAdd', name: 'Table', layout: 'spread' }, ALEX.playerId, ctx());
  eng.dispatch({ type: 'zoneAdd', name: 'Other', layout: 'spread' }, ALEX.playerId, ctx());
  for (const p of [ALEX, SAM, KIM]) eng.dispatch({ type: 'draw', zone: deckZone, count: 3, from: 'top' }, p.playerId, ctx());
  eng.dispatch({ type: 'setMode', mode: 'turn' }, ALEX.playerId, ctx()); // Alex is active
  return { eng, deckZone };
}

describe('out-of-turn-play: the turn rule', () => {
  it('Relaxed (the default) lets a non-active player play onto a shared zone; the turn stays', () => {
    const { eng } = table();
    expect(eng.state.settings.turnRule).toBeUndefined();
    const s0 = eng.state;
    const card = hand(s0, SAM.playerId).cards[0];
    const s = run(s0, { type: 'move', cards: [card], to: zoneByName(s0, 'Table').id }, SAM.playerId).state;
    expect(zoneByName(s, 'Table').cards).toContain(card);
    expect(s.turn.active).toBe(seatOf(s, ALEX.playerId));
  });

  it('Strict refuses; only the host changes the rule, and it is logged', () => {
    const { eng } = table();
    expect(() => run(eng.state, { type: 'settings', turnRule: 'strict' }, SAM.playerId)).toThrow(ActionError);
    let s = run(eng.state, { type: 'settings', turnRule: 'strict' }, ALEX.playerId).state;
    expect(s.settings.turnRule).toBe('strict');
    expect(s.log.at(-1)!.text).toBe('Alex made turns strict');
    const card = hand(s, SAM.playerId).cards[0];
    expect(() => run(s, { type: 'move', cards: [card], to: zoneByName(s, 'Table').id }, SAM.playerId)).toThrow("It's Alex's turn");
    s = run(s, { type: 'settings', turnRule: 'relaxed' }, ALEX.playerId).state;
    expect(s.settings.turnRule).toBeUndefined();
    expect(s.log.at(-1)!.text).toBe('Alex made turns relaxed');
  });

  it('setups record Strict and apply it (Relaxed when missing)', () => {
    const { eng } = table();
    const s = run(eng.state, { type: 'settings', turnRule: 'strict' }, ALEX.playerId).state;
    const c = recordSetup(s, { name: 'Strict game' });
    expect(c.turnRule).toBe('strict');
    const parsed = SetupContentSchema.parse(c);
    const seats = s.seats.filter((x) => x.playerId).map((x) => ({ name: x.name }));
    const r = expandSetup(parsed, { seats, deckSizes: Object.fromEntries(parsed.slots.map((x) => [x.id, 52])) });
    expect(r.ok && r.plan.turnRule).toBe('strict');
    const relaxed = run(eng.state, { type: 'settings', turnRule: 'relaxed' }, ALEX.playerId).state;
    expect(recordSetup(relaxed, { name: 'Free' }).turnRule).toBeUndefined();
  });
});

describe('out-of-turn-play: who played a card', () => {
  it('a move into another zone records the mover; a reorder keeps it; into a hand forgets it', () => {
    const { eng } = table();
    let s = eng.state;
    const [a, b] = hand(s, SAM.playerId).cards;
    const tableId = zoneByName(s, 'Table').id;
    s = run(s, { type: 'move', cards: [a, b], to: tableId }, SAM.playerId).state;
    expect(s.cards[a].by).toBe(seatOf(s, SAM.playerId));
    // Kim reorders within Table: Sam stays the mover
    s = run(s, { type: 'move', cards: [a], to: tableId, index: 1 }, KIM.playerId).state;
    expect(s.cards[a].by).toBe(seatOf(s, SAM.playerId));
    // Kim moves it on to Other: Kim is the mover now
    s = run(s, { type: 'move', cards: [a], to: zoneByName(s, 'Other').id }, KIM.playerId).state;
    expect(s.cards[a].by).toBe(seatOf(s, KIM.playerId));
    // into a hand: forgotten
    s = run(s, { type: 'move', cards: [b], to: hand(s, ALEX.playerId).id }, ALEX.playerId).state;
    expect(s.cards[b].by).toBeUndefined();
  });

  it('a shuffle and a gather forget the mover', () => {
    const { eng, deckZone } = table();
    let s = eng.state;
    const [a, b] = hand(s, SAM.playerId).cards;
    const tableId = zoneByName(s, 'Table').id;
    s = run(s, { type: 'move', cards: [a, b], to: tableId }, SAM.playerId).state;
    s = run(s, { type: 'shuffle', zone: tableId }, ALEX.playerId).state;
    expect(s.cards[a].by).toBeUndefined();
    s = run(s, { type: 'move', cards: [a], to: zoneByName(s, 'Other').id }, SAM.playerId).state;
    s = run(s, { type: 'gather', zones: 'all', to: deckZone }, ALEX.playerId).state;
    expect(s.cards[a].by).toBeUndefined();
  });
});
