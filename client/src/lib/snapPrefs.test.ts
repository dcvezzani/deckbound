import { beforeEach, describe, expect, it } from 'vitest';
import { getSnapPrefs, setSnapPref, snapFor } from './snapPrefs';

describe('snapPrefs', () => {
  beforeEach(() => localStorage.clear());
  it('defaults to cards on, grid off', () => {
    expect(getSnapPrefs()).toEqual({ cards: true, grid: false });
  });
  it('remembers the switches', () => {
    setSnapPref('grid', true);
    setSnapPref('cards', false);
    expect(localStorage.getItem('deckbound.snapGrid')).toBe('on');
    expect(getSnapPrefs()).toEqual({ cards: false, grid: true });
  });
  it('a zone setting wins over the device', () => {
    const dev = { cards: false, grid: false };
    expect(snapFor({ snap: 'grid' }, dev)).toEqual({ cards: true, grid: true });
    expect(snapFor({ snap: 'cards' }, dev)).toEqual({ cards: true, grid: false });
    expect(snapFor({ snap: 'off' }, { cards: true, grid: true })).toEqual({ cards: false, grid: false });
    expect(snapFor({ snap: 'default' }, dev)).toBe(dev);
  });
});
