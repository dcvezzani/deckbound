/** Pure helpers for handling cards on the Deckbound table (shared by gestures, the pile fan and the drop lens). */
import type { ZoneView } from '@vct/shared';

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
 * a selected card carries the selection (in zone order); an unselected column card carries itself and every card
 * cascaded on top of it (a solitaire run); a closed pile gives its top card (or its selection); otherwise just the card.
 */
export function dragSet(
  zone: Pick<ZoneView, 'layout' | 'cards'>,
  pressed: string,
  selected: string[],
  pileOpen: boolean,
): string[] {
  const hs = zone.cards.map((c) => c.h);
  if (selected.includes(pressed)) return hs.filter((h) => selected.includes(h));
  if (zone.layout === 'pile' && !pileOpen)
    return selected.length ? hs.filter((h) => selected.includes(h)) : hs.slice(0, 1);
  if (zone.layout === 'column') {
    const k = hs.indexOf(pressed);
    if (k >= 0) return hs.slice(k);
  }
  return [pressed];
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

/** A big pile fans out in rows: more than `over` cards wrap into rows of up to `per`. */
export function fanRows<T>(cards: T[], over = 20, per = 13): T[][] {
  if (cards.length <= over) return [cards];
  const rows: T[][] = [];
  for (let i = 0; i < cards.length; i += per) rows.push(cards.slice(i, i + per));
  return rows;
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
