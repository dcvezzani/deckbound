import { describe, expect, it } from 'vitest';
import { align, alignVerb, cascade, gridPoints, inside, leadSpot, snap } from './freeLayout';

const box = { w: 300, h: 190 };
const card = { w: 50, h: 70 };
const off = { cards: false, grid: false };

describe('free layout', () => {
  it('keeps a card inside the box', () => {
    expect(inside({ x: 280, y: 180 }, box, card)).toEqual({ x: 250, y: 120 });
    expect(inside({ x: -5, y: -9 }, box, card)).toEqual({ x: 0, y: 0 });
  });
  it('the lead spot keeps the finger where it is on the ghost', () => {
    const p = leadSpot({ x: 100, y: 100 }, { w: 64, h: 89.6 });
    expect(p.x).toBeCloseTo(68);
    expect(p.y).toBeCloseTo(4);
  });
  it('cascades several cards, each inside', () => {
    const s = cascade({ x: 249, y: 10 }, 3, box, card);
    expect(s[0]).toEqual({ x: 249, y: 10 });
    expect(s[1].x).toBe(250);
    expect(s[2].y).toBeCloseTo(13.8);
  });
  it('snaps level with a near card and draws a guide', () => {
    const r = snap({ x: 150, y: 25 }, [{ x: 20, y: 20 }], box, card, { cards: true, grid: false });
    expect(r.spot).toEqual({ x: 150, y: 20 });
    expect(r.guides).toEqual([{ y: 20 }]);
  });
  it('snaps edge to edge', () => {
    const r = snap({ x: 74, y: 100 }, [{ x: 20, y: 0 }], box, card, { cards: true, grid: false });
    expect(r.spot.x).toBe(70);
  });
  it('does not snap beyond 8px or with snapping off', () => {
    expect(snap({ x: 150, y: 30 }, [{ x: 20, y: 20 }], box, card, { cards: true, grid: false }).spot.y).toBe(
      30,
    );
    expect(snap({ x: 150, y: 22 }, [{ x: 20, y: 20 }], box, card, off).spot.y).toBe(22);
  });
  it('the grid applies where no card snaps', () => {
    const r = snap({ x: 63, y: 40 }, [], box, card, { cards: true, grid: true });
    expect(r.spot).toEqual({ x: 75, y: 35 });
    const r2 = snap({ x: 63, y: 24 }, [{ x: 200, y: 20 }], box, card, { cards: true, grid: true });
    expect(r2.spot).toEqual({ x: 75, y: 20 });
  });
  it('grid points fit inside', () => {
    const pts = gridPoints(box, card);
    expect(pts.every((p) => p.x + card.w <= box.w && p.y + card.h <= box.h)).toBe(true);
    expect(pts.length).toBe(11 * 4);
  });
  it('aligns to the outermost card or the middle', () => {
    const s = [
      { x: 0.1, y: 0.3 },
      { x: 0.5, y: 0.1 },
      { x: 0.3, y: 0.5 },
    ];
    expect(align('top', s).map((p) => p.y)).toEqual([0.1, 0.1, 0.1]);
    expect(align('bottom', s).map((p) => p.y)).toEqual([0.5, 0.5, 0.5]);
    expect(align('right', s).map((p) => p.x)).toEqual([0.5, 0.5, 0.5]);
    expect(align('center', s).map((p) => p.x)).toEqual([0.3, 0.3, 0.3]);
    expect(align('middle', s)[0].x).toBe(0.1);
  });
  it('spaces evenly between the end cards', () => {
    const s = [
      { x: 0.1, y: 0 },
      { x: 0.7, y: 0 },
      { x: 0.2, y: 0 },
      { x: 0.25, y: 0 },
    ];
    const r = align('spaceX', s).map((p) => +p.x.toFixed(3));
    expect(r).toEqual([0.1, 0.7, 0.3, 0.5]);
    expect(alignVerb('spaceY')).toBe('spaced');
    expect(alignVerb('left')).toBe('aligned');
  });
});
