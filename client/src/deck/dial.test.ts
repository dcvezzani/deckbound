import { describe, expect, it } from 'vitest';
import { angleToIndex, closesRing, dialActions, insideRing, ringCentre, sizeAt, slotAt } from './dial';

const me = { seatId: 's1', spectator: false } as never;
describe('full-view-actions: the dial', () => {
  it('offers what applies to the card', () => {
    const up = { known: true, faceUp: true };
    expect(dialActions({ me }, up, { kind: 'shared', seatId: null }, { canSelect: true })).toEqual([
      'select',
      'flip',
      'rotate',
      'point',
    ]);
    // my own hand card that others cannot see: Show
    expect(
      dialActions(
        { me },
        { known: true, faceUp: false },
        { kind: 'hand', seatId: 's1' },
        { canSelect: true },
      ),
    ).toContain('show');
    // hide-shown-cards: once shown, Hide in Show's place
    const shown = dialActions(
      { me },
      { known: true, faceUp: false, shownTo: ['*'] },
      { kind: 'hand', seatId: 's1' },
      { canSelect: true },
    );
    expect(shown).toContain('hide');
    expect(shown).not.toContain('show');
    // a back in another player's hand: no Flip or Rotate, Peek is not for hands I cannot see either way
    const back = dialActions(
      { me },
      { known: false, faceUp: false },
      { kind: 'hand', seatId: 's2' },
      { canSelect: true },
    );
    expect(back).not.toContain('flip');
    expect(back).toContain('peek');
    // a spectator: nothing but what they can select
    expect(
      dialActions(
        { me: { seatId: null, spectator: true } as never },
        up,
        { kind: 'shared', seatId: null },
        { canSelect: false },
      ),
    ).toEqual([]);
    expect(
      dialActions({ me }, up, { kind: 'shared', seatId: null }, { canSelect: true, canEdit: true }).slice(-3),
    ).toEqual(['edit', 'clone', 'delete']);
  });

  it('marker-placement: Place marker for seated players on a card whose deck they can see', () => {
    const up = { known: true, faceUp: true };
    expect(
      dialActions({ me }, up, { kind: 'shared', seatId: null }, { canSelect: true, canMark: true }),
    ).toContain('marker');
    expect(
      dialActions(
        { me },
        { known: false, faceUp: false },
        { kind: 'shared', seatId: null },
        { canSelect: true, canMark: true },
      ),
    ).not.toContain('marker');
    expect(
      dialActions(
        { me: { seatId: null, spectator: true } as never },
        up,
        { kind: 'shared', seatId: null },
        { canSelect: false, canMark: true },
      ),
    ).not.toContain('marker');
  });
  it('turns a direction into a slot, clockwise from the top', () => {
    expect(angleToIndex(0, -50, 4)).toBe(0);
    expect(angleToIndex(50, 0, 4)).toBe(1);
    expect(angleToIndex(0, 50, 4)).toBe(2);
    expect(angleToIndex(-50, 0, 4)).toBe(3);
    expect(angleToIndex(-5, -50, 4)).toBe(0);
  });
  it('places slots round the ring and telescopes from the focus', () => {
    expect(slotAt(0, 4, 100)).toEqual({ x: 0, y: -100 });
    expect(slotAt(1, 4, 100)).toEqual({ x: 100, y: 0 });
    expect([0, 1, 2, 3, 4, 5].map((i) => sizeAt(i, 0, 6))).toEqual([1.35, 1.15, 1, 1, 1, 1.15]);
  });
  it('raises the ring above the button and keeps it on screen', () => {
    expect(ringCentre({ x: 200, y: 700 }, 100, { w: 400, h: 800 })).toEqual({ x: 200, y: 516 });
    expect(ringCentre({ x: 30, y: 700 }, 100, { w: 400, h: 800 }).x).toBe(148);
  });
  it('centred-info-dial: a centred ring opens across the middle; the disc (r + 44) stays on screen', () => {
    const screen = { w: 375, h: 700 };
    expect(ringCentre({ x: 60, y: 600 }, 96, screen, undefined, undefined, true).x).toBe(187.5);
    for (const x of [0, 30, 345, 375]) {
      const c = ringCentre({ x, y: 600 }, 96, screen);
      expect(c.x - 96 - 44).toBeGreaterThanOrEqual(0);
      expect(c.x + 96 + 44).toBeLessThanOrEqual(375);
    }
    const top = ringCentre({ x: 180, y: 20 }, 96, screen);
    expect(top.y - 96 - 44).toBeGreaterThanOrEqual(0);
  });
  it('dial-stays-open: only Select, Edit card, Clone card and Delete card close the ring', () => {
    expect(['select', 'marker', 'edit', 'clone', 'delete'].every((a) => closesRing(a as never))).toBe(true);
    expect(['flip', 'rotate', 'point', 'show', 'hide', 'peek'].some((a) => closesRing(a as never))).toBe(
      false,
    );
  });
  it('dial-stays-open: a press inside the disc, buttons included', () => {
    const ring = { cx: 200, cy: 300, r: 96 };
    expect(insideRing({ x: 200, y: 300 }, ring)).toBe(true);
    expect(insideRing({ x: 200 + 96 + 50, y: 300 }, ring)).toBe(true);
    expect(insideRing({ x: 200, y: 300 + 96 + 60 }, ring)).toBe(false);
  });
});
