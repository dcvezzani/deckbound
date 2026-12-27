import { describe, expect, it } from 'vitest';
import { clampCrop, dragCrop, rotateCrop } from './ImageEditor';

describe('crop box', () => {
  const c = { x: 100, y: 100, w: 200, h: 300 };
  it('dragging an edge moves only that edge, kept inside the picture and at least 8 px', () => {
    expect(dragCrop(c, 'w', 20, 50, 1000, 800)).toEqual({ x: 120, y: 100, w: 180, h: 300 });
    expect(dragCrop(c, 'e', 900, 0, 1000, 800)).toEqual({ x: 100, y: 100, w: 900, h: 300 });
    expect(dragCrop(c, 'n', 0, -500, 1000, 800)).toEqual({ x: 100, y: 0, w: 200, h: 400 });
    expect(dragCrop(c, 's', 0, -400, 1000, 800)).toEqual({ x: 100, y: 100, w: 200, h: 8 });
  });
  it('a corner moves two edges; dragging inside moves the box, kept inside', () => {
    expect(dragCrop(c, 'se', 10, 20, 1000, 800)).toEqual({ x: 100, y: 100, w: 210, h: 320 });
    expect(dragCrop(c, 'move', 2000, -50, 1000, 800)).toEqual({ x: 800, y: 50, w: 200, h: 300 });
  });
  it('clamps a crop reaching past the picture', () => {
    expect(clampCrop({ x: -50, y: -50, w: 300, h: 300 }, 600, 400)).toEqual({ x: 0, y: 0, w: 300, h: 300 });
    expect(clampCrop({ x: 0, y: 0, w: 900, h: 900 }, 600, 400)).toEqual({ x: 0, y: 0, w: 600, h: 400 });
  });
  it('turns with the picture a quarter clockwise', () => {
    // a 1000×800 picture: the box's top left (100, 100) ends at the top right side of the 800×1000 picture
    expect(rotateCrop(c, 800)).toEqual({ x: 400, y: 100, w: 300, h: 200 });
    // four turns come back
    let r = c;
    let dims: [number, number] = [1000, 800];
    for (let i = 0; i < 4; i++) {
      r = rotateCrop(r, dims[1]);
      dims = [dims[1], dims[0]];
    }
    expect(r).toEqual(c);
  });
});
