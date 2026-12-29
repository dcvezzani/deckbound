import { describe, expect, it } from 'vitest';
import { clampSquare, turnSquare, zoomSquare } from './squareCrop';

describe('dice-images: the square', () => {
  it('stays inside the picture', () => {
    expect(clampSquare({ x: -5, y: 90, size: 500 }, 200, 100)).toEqual({ x: 0, y: 0, size: 100 });
    expect(clampSquare({ x: 190, y: 90, size: 50 }, 200, 100)).toEqual({ x: 150, y: 50, size: 50 });
    expect(clampSquare({ x: 0, y: 0, size: 1 }, 800, 800).size).toBe(100);
  });
  it('zooms around its middle', () => {
    expect(zoomSquare({ x: 50, y: 0, size: 100 }, 50, 200, 100)).toEqual({ x: 75, y: 25, size: 50 });
  });
  it('keeps showing the same part when turned, and four turns bring it back', () => {
    // 200 × 100, square at the bottom left: a clockwise turn puts it at the top left
    expect(turnSquare({ x: 0, y: 60, size: 40 }, 100)).toEqual({ x: 0, y: 0, size: 40 });
    let q = { x: 30, y: 10, size: 40 };
    for (const h of [100, 200, 100, 200]) q = turnSquare(q, h);
    expect(q).toEqual({ x: 30, y: 10, size: 40 });
  });
});
