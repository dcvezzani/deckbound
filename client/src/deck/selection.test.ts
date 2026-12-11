import { describe, expect, it } from 'vitest';
import { NO_SEL, pruneSel, renameSel, selHas, selHs, selIn, selZones, toggleSel } from './store';

describe('multi-zone-selection: the selection model', () => {
  it('adds across zones, keeps picking order, and toggles a card out', () => {
    let s = toggleSel(NO_SEL, 'hand', 'h1');
    s = toggleSel(s, 'table', 't1');
    s = toggleSel(s, 'hand', 'h2');
    expect(selHs(s)).toEqual(['h1', 't1', 'h2']);
    expect(selZones(s)).toEqual(['hand', 'table']);
    expect(selIn(s, 'hand')).toEqual(['h1', 'h2']);
    s = toggleSel(s, 'hand', 'h1');
    expect(selHas(s, 'h1')).toBe(false);
    expect(selZones(s)).toEqual(['table', 'hand']);
  });
  it('drops picks whose card left its zone, and keeps the same object when nothing changed', () => {
    const s = toggleSel(toggleSel(NO_SEL, 'hand', 'h1'), 'table', 't1');
    const cards: Record<string, string[]> = { hand: ['h1'], table: ['t1'] };
    expect(pruneSel(s, (z) => cards[z])).toBe(s);
    cards.table = [];
    expect(selHs(pruneSel(s, (z) => cards[z]))).toEqual(['h1']);
  });
});

describe('more-menu-stays-open: renameSel', () => {
  it('picks follow fresh handles and keep their zone and order', () => {
    const sel = { items: [{ zone: 't', h: 'a' }, { zone: 'h', h: 'b' }] };
    expect(renameSel(sel, { a: 'a2' })).toEqual({ items: [{ zone: 't', h: 'a2' }, { zone: 'h', h: 'b' }] });
    expect(renameSel(sel, { z: 'z2' })).toBe(sel);
  });
});
