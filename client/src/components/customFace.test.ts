import { describe, expect, it } from 'vitest';
import { customTextSize } from './Card';

describe('private-card-line-breaks: text fitting', () => {
  it('one line keeps the sizes it had; two lines fit by the longest line', () => {
    expect(customTextSize('Yes', false)).toBe(30);
    expect(customTextSize('No touchie', false)).toBe(16);
    expect(customTextSize('No\ntouchie', false)).toBeGreaterThan(customTextSize('No touchie', false));
  });
  it('more lines are bounded by their height', () => {
    expect(customTextSize('a\nb\nc\nd', false)).toBe(25);
    expect(customTextSize('a\nb\nc\nd', true)).toBe(12.5);
  });
});
