import { describe, expect, it } from 'vitest';
import { toImagePixel } from './ColourFromCard';

describe('pick-colour-from-card: toImagePixel', () => {
  const box = { left: 10, top: 20, width: 200, height: 280 };
  it('maps a point on an image that fills the box', () => {
    expect(toImagePixel({ x: 10, y: 20 }, box, { w: 500, h: 700 })).toEqual({ x: 0, y: 0 });
    expect(toImagePixel({ x: 110, y: 160 }, box, { w: 500, h: 700 })).toEqual({ x: 250, y: 350 });
  });
  it('accounts for letterboxing with object-fit contain', () => {
    // a wide image: 400x200 scaled to 200x100, centred vertically (90px bands above and below)
    expect(toImagePixel({ x: 110, y: 20 + 90 + 50 }, box, { w: 400, h: 200 })).toEqual({ x: 200, y: 100 });
  });
  it('returns null outside the drawn image', () => {
    expect(toImagePixel({ x: 110, y: 30 }, box, { w: 400, h: 200 })).toBeNull();
    expect(toImagePixel({ x: 5, y: 100 }, box, { w: 500, h: 700 })).toBeNull();
  });
});
