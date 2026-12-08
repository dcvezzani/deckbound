import { describe, it, expect } from 'vitest';
import type { TableState } from '@vct/shared';
import { ALEX, setup, run, hand, zoneByName } from './helpers.js';

const top = (s: TableState, zid: string, n = 1) => s.zones[zid].cards.slice(0, n);

describe('log-turn-markers: played count', () => {
  it('records the number of cards played from the hand', () => {
    const { eng, deckZone } = setup();
    let s = run(eng.state, { type: 'draw', zone: deckZone, count: 2, from: 'top' }, ALEX.playerId).state;
    const ids = hand(s, ALEX.playerId).cards;
    s = run(s, { type: 'move', cards: ids, to: zoneByName(s, 'Table').id }, ALEX.playerId).state;
    expect(s.log.at(-1)!.text).toContain('played');
    expect(s.log.at(-1)!.played).toBe(2);
  });
  it('does not mark a move from a pile or into a hand', () => {
    const { eng, deckZone } = setup();
    let s = run(eng.state, { type: 'move', cards: top(eng.state, deckZone), to: zoneByName(eng.state, 'Table').id }, ALEX.playerId).state;
    expect(s.log.at(-1)!.played).toBeUndefined();
    const table = zoneByName(s, 'Table');
    s = run(s, { type: 'move', cards: top(s, table.id), to: hand(s, ALEX.playerId).id }, ALEX.playerId).state;
    expect(s.log.at(-1)!.played).toBeUndefined();
  });
});
