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

import {
  fanRows,
  loupePlacement,
  readFullViewMode,
  saveFullViewMode,
  stepIndex,
  telescopeRole,
} from './handling';

describe('telescoping', () => {
  it('shows the focus whole, its three neighbours on each side wide, and the rest compressed', () => {
    expect(telescopeRole(10, 10)).toBe('focus');
    expect(telescopeRole(7, 10)).toBe('near');
    expect(telescopeRole(13, 10)).toBe('near');
    expect(telescopeRole(6, 10)).toBe('far');
    expect(telescopeRole(3, null)).toBe('far');
  });
});

describe('fan rows', () => {
  it('keeps up to 20 cards in one row and wraps more into rows of 13', () => {
    expect(fanRows(Array.from({ length: 20 }, (_, i) => i))).toHaveLength(1);
    const rows = fanRows(Array.from({ length: 52 }, (_, i) => i));
    expect(rows.map((r) => r.length)).toEqual([13, 13, 13, 13]);
    expect(rows[1][0]).toBe(13);
    expect(fanRows(Array.from({ length: 30 }, (_, i) => i)).map((r) => r.length)).toEqual([13, 13, 4]);
  });
});

describe('large card placement', () => {
  it('goes on the side with more room and shrinks to fit', () => {
    const nearTop = loupePlacement({ top: 120, bottom: 260 }, 800);
    expect(nearTop.top).toBeGreaterThanOrEqual(260);
    expect(nearTop.width).toBe(150);
    const nearBottom = loupePlacement({ top: 600, bottom: 700 }, 800);
    expect(nearBottom.top + nearBottom.width * 1.4).toBeLessThanOrEqual(600);
    const tight = loupePlacement({ top: 100, bottom: 700 }, 800);
    expect(tight.width).toBeLessThan(150);
  });
});

describe('full view', () => {
  it('steps through a zone and stops at its ends', () => {
    expect(stepIndex(1, 5, 1)).toBe(2);
    expect(stepIndex(4, 5, 1)).toBe(4);
    expect(stepIndex(0, 5, -1)).toBe(0);
  });
  it('remembers the mode on this device, defaulting to the whole card', () => {
    localStorage.clear();
    expect(readFullViewMode()).toBe('card');
    saveFullViewMode('details');
    expect(readFullViewMode()).toBe('details');
    const orig = Storage.prototype.getItem;
    Storage.prototype.getItem = () => {
      throw new Error('blocked');
    };
    expect(readFullViewMode()).toBe('card');
    Storage.prototype.getItem = orig;
  });
});

import { telescopeLayout } from './handling';

describe('telescope layout', () => {
  const sum = (a: number[]) => a.reduce((x, y) => x + y, 0);
  it('shares the row evenly without a focus and always fills exactly its width', () => {
    const { left, strip } = telescopeLayout(30, 330, 56, null);
    expect(left[0]).toBe(0);
    expect(left[29] + 56).toBeCloseTo(330);
    const steps = strip.slice(0, -1);
    expect(Math.max(...steps) - Math.min(...steps)).toBeLessThan(0.001);
  });
  it('shows the focus whole and its neighbours wide, the far cards evenly smaller, and still fills the width', () => {
    const { left, strip } = telescopeLayout(30, 330, 56, 15);
    expect(left[29] + 56).toBeCloseTo(330);
    expect(strip[15]).toBeCloseTo(56);
    expect(strip[14]).toBeGreaterThan(strip[5]);
    expect(strip[18]).toBeGreaterThan(strip[25]);
    // far strips are all the same on both sides: no clumps
    expect(strip[2]).toBeCloseTo(strip[26]);
    expect(Math.min(...strip.slice(0, -1))).toBeGreaterThanOrEqual(4);
    expect(sum(strip.slice(0, -1))).toBeCloseTo(330 - 56);
  });
  it('narrows the neighbourhood in a 13-card row so the far cards stay readable, with no gap after the focus', () => {
    const { left, strip } = telescopeLayout(13, 330, 56, 5);
    expect(left[12] + 56).toBeCloseTo(330);
    expect(strip[5]).toBeCloseTo(56);
    expect(Math.min(...strip.slice(0, -1))).toBeGreaterThanOrEqual(56 * 0.15 - 0.001);
  });
  it('lays a short row side by side whatever the focus', () => {
    const { left } = telescopeLayout(4, 330, 56, 1);
    expect(left).toEqual([0, 60, 120, 180]);
  });
  it('falls back to an even spread when there is no room to show the focus whole', () => {
    const { left, strip } = telescopeLayout(52, 200, 56, 26);
    expect(left[51] + 56).toBeCloseTo(200);
    const steps = strip.slice(0, -1);
    expect(Math.max(...steps) - Math.min(...steps)).toBeLessThan(0.001);
  });
});
