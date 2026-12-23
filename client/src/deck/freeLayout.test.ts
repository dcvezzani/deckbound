import { describe, expect, it } from 'vitest';
import {
  align,
  alignToZone,
  alignVerb,
  block,
  cascade,
  gridPoints,
  inside,
  leadSpot,
  nearestSlot,
  shift,
  slotSpots,
  snap,
  zoneHeight,
} from './freeLayout';

const box = { w: 300, h: 190 };
const card = { w: 50, h: 70 };
const off = { cards: false, grid: false };

describe('free layout', () => {
  it('keeps a card inside the width and below the top; the bottom is open', () => {
    expect(inside({ x: 280, y: 180 }, box, card)).toEqual({ x: 250, y: 180 });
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

  it('a zone is tall enough for its lowest card and half a card more', () => {
    expect(zoneHeight([], card)).toBe(190);
    expect(zoneHeight([10, 200], card)).toBe(305);
  });
  it('a block moves as one, stopping at the sides and the top', () => {
    const s = [
      { x: 10, y: 5 },
      { x: 60, y: 40 },
    ];
    expect(shift(s, 3, 0, box, card)).toEqual([
      { x: 13, y: 5 },
      { x: 63, y: 40 },
    ]);
    expect(shift(s, -50, -50, box, card)).toEqual([
      { x: 0, y: 0 },
      { x: 50, y: 35 },
    ]);
    expect(shift(s, 500, 300, box, card)[1]).toEqual({ x: 250, y: 340 });
  });
  it('aligns a block to the zone keeping its spacing', () => {
    const s = [
      { x: 10, y: 5 },
      { x: 60, y: 40 },
    ];
    const c = alignToZone('center', s, box, card);
    expect(c[0].x).toBe(100);
    expect(c[1].x - c[0].x).toBe(50);
    expect(alignToZone('bottom', s, box, card)[1].y).toBe(120);
    expect(alignToZone('top', s, box, card)[0].y).toBe(0);
    expect(alignToZone('right', s, box, card)[1].x).toBe(250);
  });
  it('a carried block keeps its shape', () => {
    const b = block(
      { x: 100, y: 30 },
      [
        { x: 0, y: 0 },
        { x: 60, y: -10 },
      ],
      box,
      card,
    );
    expect(b).toEqual([
      { x: 100, y: 30 },
      { x: 160, y: 20 },
    ]);
  });
});

describe('free-zone-height: a locked box stops cards at its bottom edge', () => {
  const card = { w: 50, h: 70 };
  it('inside, shift and block clamp to the bottom only when locked', () => {
    const box = { w: 300, h: 200 };
    expect(inside({ x: 10, y: 500 }, box, card).y).toBe(500);
    expect(inside({ x: 10, y: 500 }, { ...box, lock: true }, card).y).toBe(130);
    expect(
      shift(
        [
          { x: 0, y: 100 },
          { x: 60, y: 120 },
        ],
        0,
        300,
        { ...box, lock: true },
        card,
      ).map((p) => p.y),
    ).toEqual([110, 130]);
    expect(block({ x: 0, y: 190 }, [{ x: 0, y: 0 }], { ...box, lock: true }, card)[0].y).toBe(130);
  });
});

describe('free-zone-card-positions: snapping to positions', () => {
  const box = { w: 300, h: 190 };
  const card = { w: 50, h: 70 };
  const slots = [
    { x: 100, y: 0 },
    { x: 60, y: 40 },
    { x: 140, y: 40 },
  ];
  it('picks the nearest position within a third of a card, filled or not', () => {
    expect(nearestSlot({ x: 105, y: 5 }, slots, box, card)).toBe(0);
    expect(nearestSlot({ x: 135, y: 45 }, slots, box, card)).toBe(2);
    expect(nearestSlot({ x: 200, y: 100 }, slots, box, card)).toBe(-1);
  });
  it('gives one card to each position in order, then fans out from the last', () => {
    expect(slotSpots(1, 2, slots, box, card)).toEqual([slots[1], slots[2]]);
    const s = slotSpots(1, 4, slots, box, card);
    expect(s.slice(0, 2)).toEqual([slots[1], slots[2]]);
    expect(s[2].x).toBeCloseTo(140 + 9);
    expect(s[3].x).toBeCloseTo(140 + 18);
    expect(s[3].y).toBeCloseTo(40 + 3.8);
  });
});
