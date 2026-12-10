import { describe, it, expect } from 'vitest';
import { Viewer } from '../src/projection.js';

describe('out-of-turn-play: who moved a card is sent outside hands only', () => {
  const s: any = {
    decks: { d: { defs: [{ id: 'x', name: 'X' }] } },
    seats: [],
  };
  const card = { id: 'c1', deckId: 'd', defId: 'x', copyNo: 1, copyOf: 1, faceUp: false, shownTo: [], shownBy: null, peekedBy: [], by: 's2' };
  it('a table card carries its mover, face down too', () => {
    const v = new Viewer('p1');
    const zone: any = { id: 'z', kind: 'shared', layout: 'spread', cards: ['c1'], pos: {} };
    expect(v.cardView({ ...s, zones: { z: zone } }, card as any, zone).by).toBe('s2');
  });
  it('a hand card does not', () => {
    const v = new Viewer('p1');
    const zone: any = { id: 'h', kind: 'hand', seatId: 's2', layout: 'spread', cards: ['c1'], pos: {} };
    expect(v.cardView({ ...s, zones: { h: zone } }, card as any, zone).by).toBeUndefined();
  });
});
