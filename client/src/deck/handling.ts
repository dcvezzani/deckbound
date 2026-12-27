/** Pure helpers for handling cards on the Deckbound table (shared by gestures, the pile fan and the drop lens). */
import type { ZoneView } from '@vct/shared';
import { selHas, selIn, selZones, type Sel } from './store';

/** A pile is shown bottom to top, left to right; pile index 0 is its top card. */
export function pileDisplay<T>(cards: T[]): T[] {
  return cards.slice().reverse();
}

/** Position `i` in a pile shown bottom to top (with `n` cards) -> the pile index (0 = top). Insertion points use n + 1 slots. */
export function displayToPileIndex(i: number, n: number): number {
  return n - i;
}

/**
 * The cards a drag carries when `pressed` is pulled out of `zone`:
 * a selected card carries the whole selection, from every zone (multi-zone-selection): grouped by zone in the order
 * the zones were first picked from, each group in its zone's order; an unselected column card carries itself and
 * every card cascaded on top of it (a solitaire run); a closed pile gives its top card (or the selection, when it
 * holds selected cards); otherwise just the card.
 */
/** The selected cards in the order a drag of the selection carries them: zone by zone, each in its zone's order. */
export function selectionHs(sel: Sel, cardsIn: (zone: string) => string[]): string[] {
  return selZones(sel).flatMap((z) => cardsIn(z).filter((h) => selHas(sel, h)));
}

export function dragSet(
  zone: Pick<ZoneView, 'id' | 'layout' | 'cards'>,
  pressed: string,
  sel: Sel,
  pileOpen: boolean,
  cardsIn: (zone: string) => string[],
): string[] {
  const hs = zone.cards.map((c) => c.h);
  const whole = () => selectionHs(sel, (z) => (z === zone.id ? hs : cardsIn(z)));
  if (selHas(sel, pressed)) return whole();
  if (zone.layout === 'pile' && !pileOpen) return selIn(sel, zone.id).length ? whole() : hs.slice(0, 1);
  if (zone.layout === 'column') {
    const k = hs.indexOf(pressed);
    if (k >= 0) return hs.slice(k);
  }
  return [pressed];
}

/** How far (px) the finger may stray sideways while scrubbing a column and still choose where a pull starts. */
export const COLUMN_LINE = 12;

/** A column scrubs only when the first movement is clearly up or down; a slanting one drags from the pressed card. */
export function columnScrubs(dx: number, dy: number): boolean {
  return Math.abs(dy) > 2 * Math.abs(dx);
}

/** Fisheye while scrubbing: 1.45 under the finger, easing to 1 at `reach` px away. */
export function fisheyeScale(dist: number, reach = 90): number {
  const t = Math.max(0, 1 - Math.abs(dist) / reach);
  return 1 + 0.45 * t * t * (3 - 2 * t);
}

/** Telescoping: how a card sits around the card in focus (the focus itself shows whole, its neighbours wide). */
export function telescopeRole(index: number, focusIndex: number | null, reach = 3): 'focus' | 'near' | 'far' {
  if (focusIndex === null || focusIndex < 0) return 'far';
  if (index === focusIndex) return 'focus';
  return Math.abs(index - focusIndex) <= reach ? 'near' : 'far';
}

/** Where the large card goes: on the side of `rect` with more room, at most `max` wide (cards are 2.5 : 3.5). */
export function loupePlacement(rect: { top: number; bottom: number }, viewportH: number, max = 150, gap = 8) {
  const above = rect.top - gap * 2;
  const below = viewportH - rect.bottom - gap * 2;
  const room = Math.max(above, below);
  const width = Math.max(48, Math.min(max, room / 1.4));
  const h = width * 1.4;
  const top =
    above >= below ? Math.max(gap, rect.top - gap - h) : Math.min(viewportH - h - gap, rect.bottom + gap);
  return { top, width };
}

/** Full view: the next card in a zone's order (wrapping is not allowed: it stays at the ends). */
export function stepIndex(i: number, n: number, dir: 1 | -1): number {
  return Math.max(0, Math.min(n - 1, i + dir));
}

const FULL_VIEW_KEY = 'deckbound.fullView';

/** The full view mode last used on this device ('card' by default, also when storage is unavailable). */
export function readFullViewMode(): 'card' | 'details' {
  try {
    return localStorage.getItem(FULL_VIEW_KEY) === 'details' ? 'details' : 'card';
  } catch {
    return 'card';
  }
}

export function saveFullViewMode(mode: 'card' | 'details') {
  try {
    localStorage.setItem(FULL_VIEW_KEY, mode);
  } catch {
    /* storage unavailable: the choice lasts until the page reloads */
  }
}

/**
 * Lays out a row of `n` cards `cardW` wide in `width` px: where each card starts and how wide its visible strip is
 * (the next card covers the rest). Without a focus (or when everything fits side by side) the cards share the room
 * evenly. With a focus, the focus card shows whole and its `reach` neighbours on each side get `near` px, taken from
 * the cards farther away, which share what is left evenly (never less than `minFar`); if even that does not fit,
 * the wide strips shrink in proportion. The row always fills exactly the same width.
 */
export function telescopeLayout(
  n: number,
  width: number,
  cardW: number,
  focus: number | null,
  opts: { reach?: number; near?: number; gap?: number; minFar?: number } = {},
): { left: number[]; strip: number[] } {
  const { reach = 3, gap = 4 } = opts;
  const near = opts.near ?? cardW * 0.65;
  // far cards never thinner than this, so a row never turns into clumps of slivers
  if (n <= 0) return { left: [], strip: [] };
  if (n === 1) return { left: [0], strip: [cardW] };
  const natural = cardW + gap;
  const avail = Math.max(0, width - cardW);
  const even = Math.min(natural, avail / (n - 1));
  // how thin a far card may get: about half its even share, up to 15% of a card, never under 4 px
  const comfort = opts.minFar ?? Math.max(4, Math.min(cardW * 0.15, even * 0.5));
  let steps: number[] = new Array<number>(n - 1).fill(even);
  if ((n - 1) * natural > avail && focus !== null && focus >= 0) {
    // the widest neighbourhood (3, 2, 1 or 0 cards on each side) that leaves the far cards comfortable
    for (let r = reach; r >= 0; r--) {
      const wide = (i: number) => Math.abs(i - focus) <= r;
      let wideCount = 0;
      for (let i = 0; i < n - 1; i++) if (wide(i)) wideCount++;
      const far = n - 1 - wideCount;
      const hasFocus = focus < n - 1;
      // the focus shows exactly whole (the next card starts at its edge); its neighbours get up to `near`
      const focusStep = hasFocus ? cardW : 0;
      const neighbours = wideCount - (hasFocus ? 1 : 0);
      const room = avail - focusStep - far * comfort;
      if (room < 0) continue;
      const nearStep = neighbours ? Math.min(near, room / neighbours) : 0;
      // a wider neighbourhood is only worth it while each neighbour gets a real strip
      if (neighbours && nearStep < Math.max(comfort, cardW * 0.3)) continue;
      const farStep = far ? (avail - focusStep - nearStep * neighbours) / far : 0;
      steps = [];
      for (let i = 0; i < n - 1; i++) steps.push(i === focus ? focusStep : wide(i) ? nearStep : farStep);
      break;
    }
  }
  const left = [0];
  for (let i = 0; i < n - 1; i++) left.push(left[i] + steps[i]);
  return { left, strip: [...steps, cardW] };
}

/** Full view jog: px of sideways travel per card. */
export const JOG_PX = 40;
/** Full view: release speed (px/ms) from which the cards keep moving after the finger lifts. */
export const FLICK_SPEED = 1;

/**
 * Full view jog: the card shown while dragging, from the card shown when the finger went down and how far it has
 * travelled (dragging left shows later cards). Measured from the start, so dragging back undoes steps; clamped to the
 * zone's ends.
 */
export function jogIndex(start: number, dx: number, n: number, px = JOG_PX): number {
  return Math.max(0, Math.min(n - 1, start + Math.trunc(-dx / px)));
}

/**
 * Full view momentum: the delays (ms) between the steps that follow a flick released at `speed` px/ms. A faster
 * flick starts with shorter delays; each delay grows until it passes `cutoff`, where the cards stop.
 */
export function momentumSteps(speed: number, opts: { grow?: number; cutoff?: number } = {}): number[] {
  const { grow = 1.25, cutoff = 350 } = opts;
  const v = Math.abs(speed);
  if (v < FLICK_SPEED) return [];
  const delays: number[] = [];
  for (let d = Math.max(30, Math.min(200, 120 / v)); d <= cutoff; d *= grow) delays.push(Math.round(d));
  return delays;
}

/** A card is 1.4 times as tall as it is wide; a column's cascade shows this share of each covered card. */
const CARD_H = 1.4;
const CASCADE = 0.42;

/** Height of a column's cards: `n` cards of width `cardW` cascaded `step` apart (the last card whole). */
export function cascadeHeight(n: number, cardW: number, step = cardW * CASCADE): number {
  return n <= 0 ? cardW * CARD_H : step * (n - 1) + cardW * CARD_H;
}

/** The column whose strip (from its left edge to the next column's) holds `x`, measured from the group's left. */
export function columnAt(lefts: number[], x: number): number {
  let k = 0;
  for (let i = 0; i < lefts.length; i++) if (lefts[i] <= x) k = i;
  return k;
}

/** A card's span along a row (x) or down a column (y): where it starts, where its visible strip ends, where it ends. */
export interface Span {
  start: number;
  strip: number;
  end: number;
}

/**
 * in-place-drop: the drop spot under the finger at `pos` along the zone's other cards (the carried ones left out).
 * Each card but the last is split at the middle of its visible strip; the last at its middle. 0 = before the first.
 */
export function caretIndex(spans: Span[], pos: number): number {
  let i = 0;
  spans.forEach((s, k) => {
    const mid = k === spans.length - 1 ? (s.start + s.end) / 2 : (s.start + s.strip) / 2;
    if (mid < pos) i = k + 1;
  });
  return i;
}

/** in-place-drop: where the caret sits for drop spot `index`: before a card's start, or after the last card's end. */
export function caretAt(spans: Span[], index: number): number {
  if (!spans.length) return 0;
  return index >= spans.length ? spans[spans.length - 1].end : spans[Math.max(0, index)].start;
}

/**
 * zone-arrival-face: how a card lands. A zone's Face on arrival wins; otherwise the default (played out of a hand onto
 * a zone that is not a hand: face up; otherwise as it is), the other way up when it was turned over while carried.
 */
export function landingFace(o: {
  faceUp: boolean;
  fromHand: boolean;
  toHand: boolean;
  turned: boolean;
  zoneFace?: 'default' | 'up' | 'down';
}): 'up' | 'down' {
  if (o.zoneFace === 'up' || o.zoneFace === 'down') return o.zoneFace;
  const up = o.fromHand && !o.toHand ? true : o.faceUp;
  return up !== o.turned ? 'up' : 'down';
}

/** full-view-swipes: how far (px) an up or down swipe must travel, or a shorter one this fast (px/ms). */
export const SWIPE_PX = 60;
const SWIPE_FLICK = 0.5;
const SWIPE_MIN = 20;
/**
 * full-view-swipes: what a vertical swipe in full view does once released: 'up' (switch Card and Details), 'down'
 * (close) or nothing. dy is the travel (negative = up), vy the release speed in px/ms.
 */
export function verticalSwipe(dy: number, vy: number): 'up' | 'down' | null {
  if (dy <= -SWIPE_PX || (vy <= -SWIPE_FLICK && dy <= -SWIPE_MIN)) return 'up';
  if (dy >= SWIPE_PX || (vy >= SWIPE_FLICK && dy >= SWIPE_MIN)) return 'down';
  return null;
}
/** full-view-swipes: long details scroll first; a vertical press swipes only from the edge it moves away from. */
export function detailsScrolls(
  dir: 'up' | 'down',
  el: { scrollTop: number; scrollHeight: number; clientHeight: number } | null,
): boolean {
  if (!el || el.scrollHeight <= el.clientHeight + 1) return false;
  // a finger moving down scrolls the text back toward its top; moving up, toward its bottom
  return dir === 'down' ? el.scrollTop > 0 : el.scrollTop + el.clientHeight < el.scrollHeight - 1;
}
