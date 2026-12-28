import { beforeEach, describe, expect, it } from 'vitest';
import { loadDealPins, saveDealPins } from './dealPins';

function memoryStorage() {
  const m = new Map<string, string>();
  return {
    getItem: (k: string) => m.get(k) ?? null,
    setItem: (k: string, v: string) => void m.set(k, v),
    removeItem: (k: string) => void m.delete(k),
  };
}

describe('deal-pins', () => {
  beforeEach(() => {
    (globalThis as { localStorage?: unknown }).localStorage = memoryStorage();
  });
  it('round-trips per table and pile', () => {
    saveDealPins('t1', 'loot', { count: 5 });
    saveDealPins('t1', 'discard', { face: 'up' });
    expect(loadDealPins('t1', 'loot')).toEqual({ count: 5 });
    expect(loadDealPins('t1', 'discard')).toEqual({ face: 'up' });
    expect(loadDealPins('t2', 'loot')).toEqual({});
  });
  it('unpinning everything removes the entry', () => {
    saveDealPins('t1', 'loot', { count: 5 });
    saveDealPins('t1', 'loot', {});
    expect(localStorage.getItem('deckbound.dealPins')).toBe('{}');
  });
  it('ignores unreadable or bad values', () => {
    localStorage.setItem('deckbound.dealPins', 'not json');
    expect(loadDealPins('t1', 'loot')).toEqual({});
    localStorage.setItem(
      'deckbound.dealPins',
      JSON.stringify({ 't1/loot': { count: 9999, face: 'sideways' } }),
    );
    expect(loadDealPins('t1', 'loot')).toEqual({ count: 500 });
  });
  it('gives no pins when storage is unavailable', () => {
    (globalThis as { localStorage?: unknown }).localStorage = undefined;
    expect(loadDealPins('t1', 'loot')).toEqual({});
    expect(() => saveDealPins('t1', 'loot', { count: 2 })).not.toThrow();
  });
});
