/**
 * free-zone-arrange: where carried cards land in a free zone, snapping, and the Align tools.
 * Spots are card top-left corners. Landing and snapping work in pixels of the zone's box (only the screen knows the
 * card size); the table stores x as a fraction of the box's width and y in units of the zone's 190px base height
 * (free-zone-group-tools: the zone grows downwards to fit its cards).
 */

/** free-zone-group-tools: a free zone's least height, and the unit its stored y is measured in. */
export const BASE_H = 190;

export interface Size {
  w: number;
  h: number;
  /** free-zone-height: the zone's height is locked, so cards also stop at its bottom edge. */
  lock?: boolean;
}
export interface Pt {
  x: number;
  y: number;
}
/** A guide line drawn where a spot snapped to another card: vertical at `x`, or horizontal at `y`. */
export type Guide = { x: number } | { y: number };

/** The drag ghost: its card is 64px wide, drawn 32px left of and 96px above the finger. */
export const GHOST = { w: 64, left: 32, top: 96 };
/** How close an edge or center must come to another card's to snap. */
export const SNAP_PX = 8;
/** Each further carried card steps across and down by these fractions of the box (as the table does). */
export const CASCADE = { x: 0.03, y: 0.01 };

const clamp = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, n));

/** Keeps a card inside the box's width and below its top (the zone grows downwards to fit). */
export function inside(p: Pt, box: Size, card: Size): Pt {
  const y = box.lock ? clamp(p.y, 0, Math.max(0, box.h - card.h)) : Math.max(0, p.y);
  return { x: clamp(p.x, 0, Math.max(0, box.w - card.w)), y };
}

/** free-zone-group-tools: a free zone's height for cards at these tops: room for the lowest and half a card more. */
export function zoneHeight(tops: number[], card: Size): number {
  return Math.max(BASE_H, ...tops.map((y) => y + card.h * 1.5));
}

/** Moves a block of spots by (dx, dy), as far as it can go and still sit inside the width and below the top. */
export function shift(spots: Pt[], dx: number, dy: number, box: Size, card: Size): Pt[] {
  if (!spots.length) return [];
  const xs = spots.map((p) => p.x);
  const ys = spots.map((p) => p.y);
  const lo = -Math.min(...xs);
  const hi = Math.max(lo, box.w - card.w - Math.max(...xs));
  const ddx = clamp(dx, lo, hi);
  const up = -Math.min(...ys);
  const ddy = box.lock ? clamp(dy, up, Math.max(up, box.h - card.h - Math.max(...ys))) : Math.max(dy, up);
  return spots.map((p) => ({ x: p.x + ddx, y: p.y + ddy }));
}

/** free-zone-group-tools: the selection as one block, moved to an edge or the middle of the zone (pixels). */
export function alignToZone(
  how: Exclude<AlignHow, 'spaceX' | 'spaceY'>,
  spots: Pt[],
  box: Size,
  card: Size,
): Pt[] {
  if (!spots.length) return [];
  const left = Math.min(...spots.map((p) => p.x));
  const right = Math.max(...spots.map((p) => p.x)) + card.w;
  const top = Math.min(...spots.map((p) => p.y));
  const bottom = Math.max(...spots.map((p) => p.y)) + card.h;
  let dx = 0;
  let dy = 0;
  if (how === 'left') dx = -left;
  else if (how === 'right') dx = box.w - right;
  else if (how === 'center') dx = (box.w - (right - left)) / 2 - left;
  else if (how === 'top') dy = -top;
  else if (how === 'bottom') dy = box.h - bottom;
  else dy = (box.h - (bottom - top)) / 2 - top;
  return shift(spots, dx, dy, box, card);
}

/** free-zone-group-tools: the carried block keeps its shape: each card at the lead's spot plus its own offset. */
export function block(lead: Pt, offsets: Pt[], box: Size, card: Size): Pt[] {
  const spots = offsets.map((o) => ({ x: lead.x + o.x, y: lead.y + o.y }));
  return shift(spots, 0, 0, box, card);
}

/** The lead card's spot under the finger (`finger` relative to the box): where the ghost's card is drawn, at the zone's card size. */
export function leadSpot(finger: Pt, card: Size): Pt {
  const ghostH = GHOST.w * 1.4;
  return { x: finger.x - (GHOST.left / GHOST.w) * card.w, y: finger.y - (GHOST.top / ghostH) * card.h };
}

/** Spots for `n` carried cards from the lead's spot: the cascade, each kept inside the box. */
export function cascade(lead: Pt, n: number, box: Size, card: Size): Pt[] {
  const first = inside(lead, box, card);
  return Array.from({ length: n }, (_, i) =>
    inside({ x: first.x + i * CASCADE.x * box.w, y: first.y + i * CASCADE.y * BASE_H }, box, card),
  );
}

/** The best snap on one axis: `at` is the card's start, `len` its length, `others` the other cards' starts. */
function snapAxis(at: number, len: number, others: number[]): { d: number; line: number } | null {
  let best: { d: number; line: number } | null = null;
  const half = len / 2;
  for (const o of others) {
    // edges and centers in line, or edges touching (my start on their end, my end on their start)
    const pairs: [number, number][] = [
      [0, o],
      [half, o + half],
      [len, o + len],
      [0, o + len],
      [len, o],
    ];
    for (const [mine, theirs] of pairs) {
      const d = theirs - (at + mine);
      if (Math.abs(d) <= SNAP_PX && (!best || Math.abs(d) < Math.abs(best.d))) best = { d, line: theirs };
    }
  }
  return best;
}

export interface SnapOpts {
  cards: boolean;
  grid: boolean;
}

/** Snaps the lead card's spot to the other cards in the zone (then the grid on an axis with no card snap); kept inside. */
export function snap(
  spot: Pt,
  others: Pt[],
  box: Size,
  card: Size,
  opts: SnapOpts,
): { spot: Pt; guides: Guide[] } {
  const guides: Guide[] = [];
  let { x, y } = inside(spot, box, card);
  const sx = opts.cards
    ? snapAxis(
        x,
        card.w,
        others.map((o) => o.x),
      )
    : null;
  const sy = opts.cards
    ? snapAxis(
        y,
        card.h,
        others.map((o) => o.y),
      )
    : null;
  if (sx) {
    x += sx.d;
    guides.push({ x: sx.line });
  } else if (opts.grid) x = Math.round(x / (card.w / 2)) * (card.w / 2);
  if (sy) {
    y += sy.d;
    guides.push({ y: sy.line });
  } else if (opts.grid) y = Math.round(y / (card.h / 2)) * (card.h / 2);
  const kept = inside({ x, y }, box, card);
  // a guide whose snap the box undid is not shown
  return {
    spot: kept,
    guides: guides.filter((g) => ('x' in g ? kept.x === x : kept.y === y)),
  };
}

/** The grid points (half a card apart) that fit a card wholly inside the box. */
export function gridPoints(box: Size, card: Size): Pt[] {
  const out: Pt[] = [];
  const gx = card.w / 2;
  const gy = card.h / 2;
  if (gx <= 0 || gy <= 0) return out;
  for (let y = 0; y <= box.h - card.h + 0.5; y += gy)
    for (let x = 0; x <= box.w - card.w + 0.5; x += gx) out.push({ x, y });
  return out;
}

export type AlignHow = 'top' | 'middle' | 'bottom' | 'left' | 'center' | 'right' | 'spaceX' | 'spaceY';

/**
 * The Align tools, relative to the cards themselves. Cards in one zone share a size, so their top-left corners line
 * up whenever their edges or centers do: this works on the stored fractions directly.
 */
export function align(how: AlignHow, spots: Pt[]): Pt[] {
  if (spots.length < 2) return spots.map((p) => ({ ...p }));
  const axis: 'x' | 'y' = ['left', 'center', 'right', 'spaceX'].includes(how) ? 'x' : 'y';
  const vals = spots.map((p) => p[axis]);
  const lo = Math.min(...vals);
  const hi = Math.max(...vals);
  if (how === 'spaceX' || how === 'spaceY') {
    // the two end cards stay; the rest are evenly spaced between them, keeping their order (ties by original order)
    const order = spots.map((_, i) => i).sort((a, b) => vals[a] - vals[b] || a - b);
    const out = spots.map((p) => ({ ...p }));
    const step = (hi - lo) / (spots.length - 1);
    order.forEach((i, k) => (out[i][axis] = lo + k * step));
    return out;
  }
  const to = how === 'top' || how === 'left' ? lo : how === 'bottom' || how === 'right' ? hi : (lo + hi) / 2;
  return spots.map((p) => ({ ...p, [axis]: to }));
}

/** The log verb for an Align tool. */
export const alignVerb = (how: AlignHow): 'aligned' | 'spaced' =>
  how.startsWith('space') ? 'spaced' : 'aligned';

/**
 * free-zone-card-positions: the position (pixels) nearest the lead card's spot, within a third of a card's width,
 * filled or not (a card can stack on another); -1 when none is near.
 */
export function nearestSlot(lead: Pt, slots: Pt[], box: Size, card: Size): number {
  const at = inside(lead, box, card);
  let best = -1;
  let bestD = card.w / 3;
  slots.forEach((p, i) => {
    const d = Math.hypot(p.x - at.x, p.y - at.y);
    if (d <= bestD) {
      best = i;
      bestD = d;
    }
  });
  return best;
}

/** free-zone-card-positions: one card to a position from `start` on, in order; cards past the end fan out from the last. */
export function slotSpots(start: number, n: number, slots: Pt[], box: Size, card: Size): Pt[] {
  const last = slots[slots.length - 1];
  return Array.from({ length: n }, (_, i) => {
    const p = slots[start + i];
    if (p) return { x: p.x, y: p.y };
    const k = start + i - (slots.length - 1);
    return inside({ x: last.x + k * CASCADE.x * box.w, y: last.y + k * CASCADE.y * BASE_H }, box, card);
  });
}
