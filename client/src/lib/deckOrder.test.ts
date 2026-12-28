import { describe, expect, it } from 'vitest';
import { duplicateCards, moveCards, movesAnything } from './deckOrder';

const deck = (...n: number[]) => n.map((i) => ({ id: `c${i}`, name: `Card ${i}` }));
const ids = (cs: { id: string }[]) => cs.map((c) => c.id.slice(1)).join('');

describe('deck-selection-footer: moving several cards', () => {
  const cards = deck(1, 2, 3, 4, 5, 6);
  it('moves a run one step, keeping its order', () => {
    expect(ids(moveCards(cards, ['c3', 'c4'], { step: -1 }))).toBe('134256');
    expect(ids(moveCards(cards, ['c4', 'c3'], { step: 1 }))).toBe('125346');
  });
  it('gathers a scattered selection first', () => {
    expect(ids(moveCards(cards, ['c2', 'c5'], { step: 1 }))).toBe('134256');
    expect(ids(moveCards(cards, ['c2', 'c5'], { step: -1 }))).toBe('125346');
  });
  it('moves to the top, the bottom, or before a card', () => {
    expect(ids(moveCards(cards, ['c3', 'c5'], { index: 0 }))).toBe('351246');
    expect(ids(moveCards(cards, ['c1', 'c3'], { index: 4 }))).toBe('245613');
    // before card 2: its index among the unselected (1, 2, 4, 6) is 1
    expect(ids(moveCards(cards, ['c4', 'c6'], { index: 1 }))).toBe('146235');
  });
  it('knows when a move changes nothing', () => {
    expect(movesAnything(cards, ['c1', 'c2'], { step: -1 })).toBe(false);
    expect(movesAnything(cards, ['c6'], { step: 1 })).toBe(false);
    expect(movesAnything(cards, ['c1', 'c3'], { step: -1 })).toBe(true);
  });
});

describe('deck-selection-footer: duplicating several cards', () => {
  it('puts each copy after its original and returns the copies', () => {
    let n = 0;
    const r = duplicateCards(deck(1, 2, 3), ['c1', 'c3'], () => `x${++n}`);
    expect(r.cards.map((c) => c.name)).toEqual([
      'Card 1',
      'Card 1 (copy)',
      'Card 2',
      'Card 3',
      'Card 3 (copy)',
    ]);
    expect(r.copies).toEqual(['x1', 'x2']);
  });
});
