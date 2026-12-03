import { describe, expect, it } from 'vitest';
import { displayToPileIndex, dragSet, fisheyeScale, pileDisplay } from './handling';

const zone = (layout: 'pile' | 'column' | 'spread', hs: string[]) => ({
  layout,
  cards: hs.map((h) => ({ h, faceUp: true, known: true })),
});

describe('pile display', () => {
  it('shows a pile bottom to top and maps insertion points back to pile indexes (0 = top)', () => {
    expect(pileDisplay(['top', 'mid', 'bottom'])).toEqual(['bottom', 'mid', 'top']);
    // 3 cards shown bottom..top: slot 0 (left of everything) is the bottom = pile index 3; slot 3 (far right) is the top = 0
    expect(displayToPileIndex(0, 3)).toBe(3);
    expect(displayToPileIndex(3, 3)).toBe(0);
    expect(displayToPileIndex(1, 3)).toBe(2);
  });
});

describe('what a drag carries', () => {
  it('an unselected column card carries itself and every card on top of it (a solitaire run)', () => {
    const col = zone('column', ['K', 'Q', 'J', '10']);
    expect(dragSet(col, 'Q', [], false)).toEqual(['Q', 'J', '10']);
    expect(dragSet(col, '10', [], false)).toEqual(['10']);
  });
  it('a selected card carries the selection in zone order', () => {
    expect(dragSet(zone('column', ['K', 'Q', 'J', '10']), 'J', ['10', 'K', 'J'], false)).toEqual([
      'K',
      'J',
      '10',
    ]);
    expect(dragSet(zone('spread', ['a', 'b', 'c']), 'c', ['c', 'a'], false)).toEqual(['a', 'c']);
  });
  it('a closed pile gives its top card or its selection; an open pile gives the pressed card', () => {
    const pile = zone('pile', ['t', 'm', 'b']);
    expect(dragSet(pile, 't', [], false)).toEqual(['t']);
    expect(dragSet(pile, 't', ['b', 'm'], false)).toEqual(['m', 'b']);
    expect(dragSet(pile, 'm', [], true)).toEqual(['m']);
    expect(dragSet(pile, 'm', ['t', 'm', 'b'], true)).toEqual(['t', 'm', 'b']);
  });
});

describe('fisheye', () => {
  it('is largest under the finger and back to normal size beyond its reach', () => {
    expect(fisheyeScale(0)).toBeCloseTo(1.45);
    expect(fisheyeScale(45)).toBeGreaterThan(1);
    expect(fisheyeScale(45)).toBeLessThan(1.45);
    expect(fisheyeScale(-45)).toBeCloseTo(fisheyeScale(45));
    expect(fisheyeScale(90)).toBe(1);
    expect(fisheyeScale(300)).toBe(1);
  });
});
