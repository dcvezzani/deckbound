import { describe, it, expect } from 'vitest';
import { shouldClose } from './swipeClose';

describe('swipe-down-panels: shouldClose', () => {
  it('closes past a third of the height', () => {
    expect(shouldClose(101, 300, 0)).toBe(true);
    expect(shouldClose(99, 300, 0)).toBe(false);
  });
  it('closes on a flick, but not a tiny one', () => {
    expect(shouldClose(40, 300, 1)).toBe(true);
    expect(shouldClose(20, 300, 1)).toBe(false);
    expect(shouldClose(40, 300, 0.3)).toBe(false);
  });
});
