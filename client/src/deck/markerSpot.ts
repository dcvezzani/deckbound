import type { CSSProperties } from 'react';

/** marker-placement: a point on a card, as fractions (0..1) of its width and height. */
export interface Spot {
  x: number;
  y: number;
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const round = (v: number) => Math.round(v * 1000) / 1000;

/** The spot under a pointer, as fractions of the card's box, kept on the card. */
export function spotFromPoint(
  rect: { left: number; top: number; width: number; height: number },
  x: number,
  y: number,
): Spot {
  if (rect.width <= 0 || rect.height <= 0) return { x: 0, y: 0 };
  return { x: round(clamp01((x - rect.left) / rect.width)), y: round(clamp01((y - rect.top) / rect.height)) };
}

/**
 * The badge's position for a deck's spot: its centre on the spot, kept fully inside the card at any card size
 * (half the badge's width and height from each edge). No spot: the stylesheet's top-left corner.
 */
export function markerStyle(spot: Spot | undefined, half = { x: 11, y: 9 }): CSSProperties | undefined {
  if (!spot) return undefined;
  const pos = (v: number, h: number) => `clamp(${h}px, ${round(clamp01(v) * 100)}%, calc(100% - ${h}px))`;
  return { left: pos(spot.x, half.x), top: pos(spot.y, half.y), transform: 'translate(-50%, -50%)' };
}
