/**
 * full-view-actions: the pure parts of full view's ring of card actions (which apply, the dial's geometry, sizes).
 */
import type { CardView, TableView, ZoneView } from '@vct/shared';

export type DialAction =
  'select' | 'flip' | 'rotate' | 'point' | 'show' | 'hide' | 'peek' | 'marker' | 'edit' | 'clone' | 'delete';

export const DIAL_LABELS: Record<DialAction, string> = {
  select: 'Select',
  flip: 'Flip',
  rotate: 'Rotate',
  point: 'Point',
  show: 'Show',
  hide: 'Hide',
  peek: 'Peek',
  marker: 'Place marker',
  edit: 'Edit card',
  clone: 'Clone card',
  delete: 'Delete card',
};

/** The card's actions, in the ring's fixed order (Select at the top, then clockwise); only those that apply. */
export function dialActions(
  view: Pick<TableView, 'me'>,
  card: Pick<CardView, 'known' | 'faceUp' | 'shownTo'>,
  zone: Pick<ZoneView, 'kind' | 'seatId'>,
  opts: { canSelect: boolean; canEdit?: boolean; canMark?: boolean },
): DialAction[] {
  const out: DialAction[] = [];
  const me = view.me.seatId;
  const others = (zone.kind === 'hand' || zone.kind === 'player') && zone.seatId !== me;
  const seated = !view.me.spectator && !!me;
  if (opts.canSelect) out.push('select');
  if (seated && !others) out.push('flip', 'rotate');
  if (seated) out.push('point');
  // hide-shown-cards: a card I'm showing offers Hide in Show's place
  if (seated && zone.kind === 'hand' && zone.seatId === me && !card.faceUp)
    out.push(card.shownTo?.length ? 'hide' : 'show');
  if (seated && !card.known) out.push('peek');
  // marker-placement: where markers sit on this card's deck (a card whose deck I can see)
  if (seated && opts.canMark && card.known) out.push('marker');
  // clone-private-card-at-table, delete-private-card-at-table: the owner makes a variant or deletes it from here
  if (opts.canEdit) out.push('edit', 'clone', 'delete');
  return out;
}

/** The slot (0 at the top, clockwise) that a finger at (dx, dy) from the ring's centre points at. */
export function angleToIndex(dx: number, dy: number, n: number): number {
  if (n <= 1) return 0;
  let a = Math.atan2(dx, -dy); // 0 at the top, clockwise
  if (a < 0) a += 2 * Math.PI;
  return Math.round(a / ((2 * Math.PI) / n)) % n;
}

/** Where slot i of n sits, relative to the centre, on a ring of radius r. */
export function slotAt(i: number, n: number, r: number): { x: number; y: number } {
  const a = (i / n) * 2 * Math.PI;
  return { x: Math.round(r * Math.sin(a)) || 0, y: Math.round(-r * Math.cos(a)) || 0 };
}

/** Gradient telescoping: the focused button largest, its neighbours a little smaller, the rest at rest. */
export function sizeAt(i: number, focus: number, n: number): number {
  const d = Math.min(Math.abs(i - focus), n - Math.abs(i - focus));
  return d === 0 ? 1.35 : d === 1 ? 1.15 : 1;
}

/** The ring's centre: raised above the button so the whole ring fits, kept inside the screen. */
export function ringCentre(
  button: { x: number; y: number },
  r: number,
  screen: { w: number; h: number },
  /** centred-info-dial: beyond the actions the disc reaches 44 px, so 48 keeps it whole on screen */
  margin = 48,
  /** how far above the button the lowest action sits: clear of the finger that opened the ring */
  lift = 84,
  /** centred-info-dial: open across the middle of the screen, wherever the button is */
  centred = false,
): { x: number; y: number } {
  const pad = r + margin;
  return {
    x: Math.min(Math.max(centred ? screen.w / 2 : button.x, pad), screen.w - pad),
    y: Math.min(Math.max(button.y - r - lift, pad), screen.h - pad),
  };
}

/** dial-stays-open: the actions that hand over to something else (the selection, the card maker, a confirm) close the ring. */
export function closesRing(a: DialAction): boolean {
  // marker-placement: Place marker hands over to the placing screen
  return a === 'select' || a === 'marker' || a === 'edit' || a === 'clone' || a === 'delete';
}

/** dial-stays-open: a press within the ring's disc (its buttons at their largest included) dials or taps it. */
export function insideRing(
  p: { x: number; y: number },
  ring: { cx: number; cy: number; r: number },
): boolean {
  return Math.hypot(p.x - ring.cx, p.y - ring.cy) <= ring.r + 56;
}
