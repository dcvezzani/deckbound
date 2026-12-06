import { describe, expect, it } from 'vitest';
import {
  cascadeHeight,
  columnAt,
  columnScrubs,
  displayToPileIndex,
  dragSet,
  fisheyeScale,
  pileDisplay,
} from './handling';

const zone = (layout: 'pile' | 'column' | 'spread', hs: string[], id = 'z') => ({
  id,
  layout,
  cards: hs.map((h) => ({ h, faceUp: true, known: true })),
});
/** A selection of cards all in zone `z` (or `[zone, h]` pairs), in picking order. */
const sel = (...xs: (string | [string, string])[]) => ({
  items: xs.map((x) => (typeof x === 'string' ? { zone: 'z', h: x } : { zone: x[0], h: x[1] })),
});
const none = () => [];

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
    expect(dragSet(col, 'Q', sel(), false, none)).toEqual(['Q', 'J', '10']);
    expect(dragSet(col, '10', sel(), false, none)).toEqual(['10']);
  });
  it('a selected card carries the selection in zone order', () => {
    expect(dragSet(zone('column', ['K', 'Q', 'J', '10']), 'J', sel('10', 'K', 'J'), false, none)).toEqual([
      'K',
      'J',
      '10',
    ]);
    expect(dragSet(zone('spread', ['a', 'b', 'c']), 'c', sel('c', 'a'), false, none)).toEqual(['a', 'c']);
  });
  it('a closed pile gives its top card or its selection; an open pile gives the pressed card', () => {
    const pile = zone('pile', ['t', 'm', 'b']);
    expect(dragSet(pile, 't', sel(), false, none)).toEqual(['t']);
    expect(dragSet(pile, 't', sel('b', 'm'), false, none)).toEqual(['m', 'b']);
    expect(dragSet(pile, 'm', sel(), true, none)).toEqual(['m']);
    expect(dragSet(pile, 'm', sel('t', 'm', 'b'), true, none)).toEqual(['t', 'm', 'b']);
  });
  it('multi-zone-selection: a selected card carries every selected card, grouped by zone in picking order', () => {
    const cards: Record<string, string[]> = { hand: ['h1', 'h2', 'h3'], table: ['t1', 't2'], z: ['a', 'b'] };
    const s = sel(['table', 't2'], ['hand', 'h3'], ['table', 't1'], ['hand', 'h1'], ['z', 'b']);
    // zones first picked: table, hand, z; each group in its zone's order
    expect(dragSet(zone('spread', cards.z), 'b', s, false, (id) => cards[id])).toEqual([
      't1',
      't2',
      'h1',
      'h3',
      'b',
    ]);
    // an unselected card carries only itself (the picks stay)
    expect(dragSet(zone('spread', cards.z), 'a', s, false, (id) => cards[id])).toEqual(['a']);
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

import { loupePlacement, readFullViewMode, saveFullViewMode, stepIndex, telescopeRole } from './handling';

describe('telescoping', () => {
  it('shows the focus whole, its three neighbours on each side wide, and the rest compressed', () => {
    expect(telescopeRole(10, 10)).toBe('focus');
    expect(telescopeRole(7, 10)).toBe('near');
    expect(telescopeRole(13, 10)).toBe('near');
    expect(telescopeRole(6, 10)).toBe('far');
    expect(telescopeRole(3, null)).toBe('far');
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

import { jogIndex, momentumSteps } from './handling';

describe('full view jog and momentum', () => {
  it('moves one card per 40 px of travel, undoes steps when dragging back, and stops at the ends', () => {
    expect(jogIndex(0, -160, 10)).toBe(4);
    expect(jogIndex(0, -39, 10)).toBe(0);
    expect(jogIndex(4, 80, 10)).toBe(2);
    expect(jogIndex(8, -400, 10)).toBe(9);
    expect(jogIndex(1, 400, 10)).toBe(0);
  });
  it('keeps going after a hard flick, slowing down; a slow release does not', () => {
    expect(momentumSteps(0.5)).toEqual([]);
    const hard = momentumSteps(3);
    expect(hard.length).toBeGreaterThanOrEqual(10);
    expect(hard.length).toBeLessThanOrEqual(15);
    for (let i = 1; i < hard.length; i++) expect(hard[i]).toBeGreaterThan(hard[i - 1]);
    const light = momentumSteps(-1.1);
    expect(light.length).toBeGreaterThan(0);
    expect(light.length).toBeLessThan(hard.length);
  });
});

describe('columnScrubs', () => {
  it('scrubs only on a clearly vertical first movement', () => {
    expect(columnScrubs(1, 8)).toBe(true);
    expect(columnScrubs(-3, -9)).toBe(true);
    expect(columnScrubs(4, 8)).toBe(false);
    expect(columnScrubs(6, 6)).toBe(false);
    expect(columnScrubs(8, 0)).toBe(false);
  });
});

describe('overlapping-columns', () => {
  it('a column is as tall as its cascade plus one whole card', () => {
    expect(cascadeHeight(0, 64)).toBeCloseTo(89.6, 5);
    expect(cascadeHeight(3, 64)).toBeCloseTo(2 * 26.88 + 89.6, 5);
  });
  it('picks the column whose strip holds the point', () => {
    const lefts = [0, 45, 90, 135];
    expect(columnAt(lefts, -5)).toBe(0);
    expect(columnAt(lefts, 44)).toBe(0);
    expect(columnAt(lefts, 45)).toBe(1);
    expect(columnAt(lefts, 400)).toBe(3);
  });
});

import { caretAt, caretIndex } from './handling';
describe('in-place-drop: caret index (2.2)', () => {
  // a column cascade: strips of 20 from 0, each card 90 tall
  const spans = [0, 20, 40].map((s) => ({ start: s, strip: s + 20, end: s + 90 }));
  it('splits each card at the middle of its strip, the last at its middle', () => {
    expect(caretIndex(spans, -5)).toBe(0);
    expect(caretIndex(spans, 9)).toBe(0);
    expect(caretIndex(spans, 11)).toBe(1);
    expect(caretIndex(spans, 35)).toBe(2);
    expect(caretIndex(spans, 80)).toBe(2);
    expect(caretIndex(spans, 90)).toBe(3);
    expect(caretIndex([], 50)).toBe(0);
  });
  it('places the caret before a card or after the last', () => {
    expect(caretAt(spans, 0)).toBe(0);
    expect(caretAt(spans, 2)).toBe(40);
    expect(caretAt(spans, 3)).toBe(130);
  });
});

import { landingFace } from './handling';
describe('zone-arrival-face: landing face (2.2)', () => {
  const base = { faceUp: false, fromHand: false, toHand: false, turned: false };
  it('Default: played out of a hand face up, otherwise kept; into a hand kept', () => {
    expect(landingFace({ ...base, fromHand: true })).toBe('up');
    expect(landingFace(base)).toBe('down');
    expect(landingFace({ ...base, faceUp: true })).toBe('up');
    expect(landingFace({ ...base, fromHand: true, toHand: true })).toBe('down');
  });
  it('turned over: the other way up from the default', () => {
    expect(landingFace({ ...base, fromHand: true, turned: true })).toBe('down');
    expect(landingFace({ ...base, turned: true })).toBe('up');
  });
  it("the zone's face wins", () => {
    expect(landingFace({ ...base, fromHand: true, zoneFace: 'down' })).toBe('down');
    expect(landingFace({ ...base, turned: true, zoneFace: 'down' })).toBe('down');
    expect(landingFace({ ...base, zoneFace: 'up' })).toBe('up');
    expect(landingFace({ ...base, zoneFace: 'default', faceUp: true })).toBe('up');
  });
});
