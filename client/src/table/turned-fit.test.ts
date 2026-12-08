import { describe, it, expect } from 'vitest';
import { turnedFit } from './rotation';

describe('consistent-card-orientation: turnedFit', () => {
  it("fits a turned card in the upright card's own box (the loupe)", () => {
    expect(turnedFit(0, 150)).toBe(1);
    expect(turnedFit(4, 150)).toBeCloseTo(1, 6);
    expect(turnedFit(2, 150)).toBeCloseTo(2.5 / 3.5, 4);
    expect(turnedFit(1, 150)).toBeCloseTo(1 / (Math.SQRT1_2 * (1 + 3.5 / 2.5)), 4);
    expect(turnedFit(undefined, 64)).toBe(1);
  });
  it("lets a sideways card in full view use the screen's width, never above full size", () => {
    // a phone: card 343 wide (480 tall), 343 of width available
    expect(turnedFit(2, 343, 343)).toBeCloseTo(343 / 480, 3);
    // a wide screen: card 330 wide (462 tall), 1200 wide: the height limits it
    expect(turnedFit(2, 330, 1200)).toBeCloseTo(1, 3);
    expect(turnedFit(4, 330, 1200)).toBeCloseTo(1, 6);
  });
});
