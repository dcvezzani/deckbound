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
