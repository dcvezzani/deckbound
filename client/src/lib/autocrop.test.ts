import { describe, expect, it } from 'vitest';
import { autocrop, CARD_RATIO } from './autocrop';

/** A width×height RGBA image of `bg` with a `fg` rectangle, plus a little noise. */
function image(
  width: number,
  height: number,
  rect: { x: number; y: number; w: number; h: number },
  noise = 12,
) {
  const data = new Uint8ClampedArray(width * height * 4);
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647 - 0.5) * noise;
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;
      const inside = x >= rect.x && x < rect.x + rect.w && y >= rect.y && y < rect.y + rect.h;
      const v = inside ? 20 : 176;
      data[i] = v + rnd();
      data[i + 1] = v + rnd();
      data[i + 2] = v + rnd();
      data[i + 3] = 255;
    }
  return { width, height, data };
}

describe('autocrop', () => {
  it('finds a card on a noisy background and returns a card-shaped box around it', () => {
    const b = autocrop(image(300, 400, { x: 60, y: 50, w: 150, h: 210 }))!;
    expect(b).not.toBeNull();
    expect(b.w / b.h).toBeCloseTo(CARD_RATIO, 1);
    expect(b.x).toBeLessThanOrEqual(60);
    expect(b.y).toBeLessThanOrEqual(50);
    expect(b.x + b.w).toBeGreaterThanOrEqual(210);
    expect(b.y + b.h).toBeGreaterThanOrEqual(260);
    expect(b.w).toBeLessThan(170);
  });

  it('ignores a speck and widens a tall card to the card shape', () => {
    const img = image(300, 300, { x: 120, y: 20, w: 60, h: 260 });
    // a speck in the corner area
    for (let y = 280; y < 283; y++)
      for (let x = 10; x < 13; x++) img.data.fill(0, (y * 300 + x) * 4, (y * 300 + x) * 4 + 3);
    const b = autocrop(img)!;
    expect(b.w / b.h).toBeCloseTo(CARD_RATIO, 1);
    expect(b.y).toBeLessThanOrEqual(20);
    expect(b.y + b.h).toBeGreaterThanOrEqual(280);
    expect(b.x + b.w / 2).toBeCloseTo(150, -1);
  });

  it('finds a card that nearly fills a photo on a woven cloth (the card reaches into the edge strip)', () => {
    // light woven cloth (a strong checker texture), a card with a black border and a yellow face, 4 px from the top
    const W = 286;
    const H = 400;
    const data = new Uint8ClampedArray(W * H * 4);
    const card = { x: 18, y: 4, w: 250, h: 390 };
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++) {
        const i = (y * W + x) * 4;
        const inCard = x >= card.x && x < card.x + card.w && y >= card.y && y < card.y + card.h;
        const rim =
          inCard &&
          (x < card.x + 12 || x >= card.x + card.w - 12 || y < card.y + 12 || y >= card.y + card.h - 12);
        const rgb = !inCard
          ? (x + y) % 2
            ? [235, 235, 232]
            : [150, 150, 148]
          : rim
            ? [25, 22, 20]
            : [225, 185, 95];
        data.set([...rgb, 255], i);
      }
    const b = autocrop({ width: W, height: H, data })!;
    expect(b).not.toBeNull();
    expect(b.x).toBeLessThanOrEqual(card.x + 2);
    expect(b.x + b.w).toBeGreaterThanOrEqual(card.x + card.w - 2);
    expect(b.y).toBeLessThanOrEqual(card.y + 2);
    expect(b.y + b.h).toBeGreaterThanOrEqual(card.y + card.h - 2);
    expect(b.h).toBeLessThan(card.h + 20); // (widened to the card shape, so only the height is tight)
  });

  it('gives up on a plain picture', () => {
    expect(autocrop(image(200, 200, { x: 0, y: 0, w: 0, h: 0 }))).toBeNull();
  });
});
