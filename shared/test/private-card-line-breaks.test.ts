import { describe, expect, it } from 'vitest';
import { CustomFaceSchema, customName, normalizeCustomText } from '../src/cards.js';

describe('private-card-line-breaks', () => {
  it('keeps line breaks; trims lines and blank ends; never two blank lines in a row', () => {
    expect(normalizeCustomText('No\r\ntouchie')).toBe('No\ntouchie');
    expect(normalizeCustomText('\n\n  No  \n\n\n\ntouchie \n\n')).toBe('No\n\ntouchie');
    expect(normalizeCustomText('   ')).toBe('');
  });

  it('at most 4 lines and 120 characters; the name reads line breaks as spaces', () => {
    expect(CustomFaceSchema.parse({ text: 'a\nb\nc\nd' }).text).toBe('a\nb\nc\nd');
    expect(CustomFaceSchema.safeParse({ text: 'a\nb\nc\nd\ne' }).success).toBe(false);
    expect(CustomFaceSchema.safeParse({ text: 'x'.repeat(121) }).success).toBe(false);
    expect(CustomFaceSchema.safeParse({ text: '\n \n' }).success).toBe(false); // nothing left: needs text or a colour
    expect(customName({ text: 'No\ntouchie' })).toBe('No touchie');
  });
});
