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
