import { describe, it, expect } from 'vitest';
import type { TableState } from '@vct/shared';
import { ALEX, SAM, setup, run, hand, zoneByName } from './helpers.js';

const top = (s: TableState, zid: string, n = 1) => s.zones[zid].cards.slice(0, n);

describe('log-moved-tag: moved count', () => {
  it('a move from a table zone, and a two-card move, are tagged moved', () => {
    const { eng, deckZone } = setup();
    const table = zoneByName(eng.state, 'Table').id;
    const discard = zoneByName(eng.state, 'Discard').id;
    let s = run(eng.state, { type: 'move', cards: top(eng.state, deckZone, 2), to: table }, ALEX.playerId).state;
    expect(s.log.at(-1)!.moved).toBe(2);
    s = run(s, { type: 'move', cards: top(s, table), to: discard }, ALEX.playerId).state;
    const e = s.log.at(-1)!;
    expect(e.text).toMatch(/moved .* from Table to Discard/);
    expect(e.moved).toBe(1);
    expect(e.played).toBeUndefined();
  });
  it('a play from the hand is played, not moved', () => {
    const { eng, deckZone } = setup();
    let s = run(eng.state, { type: 'draw', zone: deckZone, count: 1, from: 'top' }, ALEX.playerId).state;
    s = run(s, { type: 'move', cards: hand(s, ALEX.playerId).cards, to: zoneByName(s, 'Table').id }, ALEX.playerId).state;
    expect(s.log.at(-1)!.played).toBe(1);
    expect(s.log.at(-1)!.moved).toBeUndefined();
  });
  it('passing and rotating carry neither', () => {
    const { eng, deckZone } = setup();
    let s = run(eng.state, { type: 'draw', zone: deckZone, count: 2, from: 'top' }, ALEX.playerId).state;
    const [a, b] = hand(s, ALEX.playerId).cards;
    s = run(s, { type: 'move', cards: [a], to: hand(s, SAM.playerId).id }, ALEX.playerId).state;
    expect(s.log.at(-1)!.text).toContain('passed');
    expect(s.log.at(-1)!.moved).toBeUndefined();
    s = run(s, { type: 'move', cards: [b], to: zoneByName(s, 'Table').id }, ALEX.playerId).state;
    s = run(s, { type: 'rotate', cards: [b], by: 1 } as never, ALEX.playerId).state;
    expect(s.log.at(-1)!.moved).toBeUndefined();
    expect(s.log.at(-1)!.played).toBeUndefined();
  });
});
