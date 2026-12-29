import { expect, it } from 'vitest';
import { GLYPH_CONTRAST, contrast, glyphOn } from './contrast';

it('custom-dice: warns for black on dark blue, not for the plain die', () => {
  expect(contrast('#000000', '#ffffff')).toBeCloseTo(21);
  expect(contrast('#123456', '#123456')).toBe(1);
  expect(contrast('#10204a', '#000000')).toBeLessThan(GLYPH_CONTRAST);
  expect(contrast('#fbf7ea', '#1d1a14')).toBeGreaterThan(GLYPH_CONTRAST);
});

it('custom-dice: numbers without a chosen color stay readable on any die', () => {
  expect(glyphOn()).toBe('#1d1a14');
  expect(glyphOn('#2040c0')).toBe('#ffffff');
  expect(glyphOn('#2040c0', '#000000')).toBe('#000000');
});
