import { describe, expect, it } from 'vitest';
import { autocrop } from '@vct/shared';

type Rect = { x: number; y: number; w: number; h: number };
type RGB = [number, number, number];

/** A width×height RGBA picture: `bg(x, y)` everywhere, a card (`rim` border, `face` inside) at `card`. */
function picture(
  width: number,
  height: number,
  card: Rect,
  bg: (x: number, y: number) => RGB,
  rim: RGB,
  face: RGB,
  rimW = 10,
) {
  const data = new Uint8ClampedArray(width * height * 4);
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const inCard = x >= card.x && x < card.x + card.w && y >= card.y && y < card.y + card.h;
      const onRim =
        inCard &&
        (x < card.x + rimW ||
          x >= card.x + card.w - rimW ||
          y < card.y + rimW ||
          y >= card.y + card.h - rimW);
      data.set([...(!inCard ? bg(x, y) : onRim ? rim : face), 255], (y * width + x) * 4);
    }
  return { width, height, data };
}

let seed = 7;
const noise = (n: number) => ((seed = (seed * 16807) % 2147483647) / 2147483647 - 0.5) * n;
const flat =
  (v: RGB, n = 0) =>
  (): RGB => [v[0] + noise(n), v[1] + noise(n), v[2] + noise(n)];

/** The box hugs the card: within `tol` px of each edge. */
function expectHugs(b: Rect | null, card: Rect, tol = 6) {
  expect(b).not.toBeNull();
  expect(Math.abs(b!.x - card.x)).toBeLessThanOrEqual(tol);
  expect(Math.abs(b!.y - card.y)).toBeLessThanOrEqual(tol);
  expect(Math.abs(b!.x + b!.w - (card.x + card.w))).toBeLessThanOrEqual(tol);
  expect(Math.abs(b!.y + b!.h - (card.y + card.h))).toBeLessThanOrEqual(tol);
}

const dark: RGB = [25, 22, 20];
const yellow: RGB = [225, 185, 95];

describe('autocrop', () => {
  it('returns the card at its own shape on a noisy grey background', () => {
    const card = { x: 60, y: 50, w: 150, h: 210 };
    expectHugs(autocrop(picture(300, 400, card, flat([176, 176, 176], 24), dark, dark)), card);
  });

  it('keeps a narrow card narrow (no widening to 5:7) and ignores a speck', () => {
    const card = { x: 120, y: 20, w: 60, h: 260 };
    const img = picture(300, 300, card, flat([176, 176, 176], 12), dark, dark);
    for (let y = 280; y < 283; y++)
      for (let x = 10; x < 13; x++) img.data.fill(0, (y * 300 + x) * 4, (y * 300 + x) * 4 + 3);
    expectHugs(autocrop(img), card);
  });

  it('a card nearly filling a photo on a woven cloth (the card reaches into the edge strip)', () => {
    const card = { x: 18, y: 4, w: 250, h: 390 };
    const cloth = (x: number, y: number): RGB => ((x + y) % 2 ? [235, 235, 232] : [150, 150, 148]);
    expectHugs(autocrop(picture(286, 400, card, cloth, dark, yellow, 12)), card);
  });

  it('a dark-bordered card on white paper', () => {
    const card = { x: 40, y: 30, w: 200, h: 300 };
    expectHugs(autocrop(picture(280, 360, card, flat([248, 247, 242], 6), dark, yellow)), card);
  });

  it('a light-bordered card on a dark desk', () => {
    const card = { x: 50, y: 40, w: 180, h: 260 };
    expectHugs(
      autocrop(picture(280, 340, card, flat([30, 28, 26], 8), [240, 238, 230], [90, 120, 200])),
      card,
    );
  });

  it('a card on wood grain (stripes)', () => {
    const card = { x: 45, y: 35, w: 190, h: 270 };
    const wood = (x: number): RGB => (Math.floor(x / 3) % 3 === 0 ? [120, 80, 45] : [160, 115, 70]);
    expectHugs(autocrop(picture(280, 340, card, wood, dark, yellow)), card);
  });

  it('gives up when the background matches the card edge (black card on a black desk)', () => {
    const card = { x: 50, y: 40, w: 180, h: 260 };
    expect(autocrop(picture(280, 340, card, flat([24, 22, 20], 4), dark, dark))).toBeNull();
  });

  it('gives up on a plain picture', () => {
    expect(
      autocrop(picture(200, 280, { x: 0, y: 0, w: 0, h: 0 }, flat([120, 140, 160], 10), dark, dark)),
    ).toBeNull();
  });
});
