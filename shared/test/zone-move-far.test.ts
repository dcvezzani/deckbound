import { describe, expect, it } from 'vitest';
import { groupOrder, halfwayIndex } from '../src/index.js';

const nine = [...'abcdefghi'];
const half = (slots: string[], picked: string[], dir: -1 | 1) =>
  groupOrder(slots, picked, { index: halfwayIndex(slots, picked, dir) });
const places = (start: string[], picked: string[], dir: -1 | 1, times: number) => {
  let s = start;
  return Array.from({ length: times }, () => (s = half(s, picked, dir)).indexOf(picked[0]) + 1);
};

describe('zone-move-far: halfway', () => {
  it('covers half the remaining places, at least one, and stops at the end', () => {
    expect(places(nine, ['i'], -1, 5)).toEqual([5, 3, 2, 1, 1]);
    expect(places(nine, ['a'], 1, 5)).toEqual([5, 7, 8, 9, 9]);
  });
  it('moves several together, in their order', () => {
    const ten = [...'abcdefghij'];
    expect(half(ten, ['j', 'i'], -1).join('')).toBe('abcdijefgh');
    expect(half(ten, ['a', 'b'], 1).join('')).toBe('cdefabghij');
  });
  it('counts scattered picks from the first one (earlier) or the last one (later)', () => {
    expect(half([...'abcdef'], ['c', 'f'], -1).join('')).toBe('acfbde');
    expect(half([...'abcdef'], ['a', 'd'], 1).join('')).toBe('bceadf');
  });
});
