import { describe, expect, it } from 'vitest';
import { fitFont } from './TextZone';

describe('text-zones: fitting the text', () => {
  it('takes the largest size that fits, down to the smallest', () => {
    expect(fitFont(() => true)).toBe(28);
    expect(fitFont((px) => px <= 20)).toBe(20);
    expect(fitFont(() => false)).toBe(13);
  });
});
