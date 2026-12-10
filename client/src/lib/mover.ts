import type { CardView, TableView } from '@vct/shared';
import { inkOn } from '../table/anim';

export interface Mover {
  initials: string;
  color: string;
  ink: string;
  name: string;
}

/** out-of-turn-play: up to two initials from a name ("Sam" -> "S", "Mary Jane" -> "MJ"). */
export function initialsOf(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  return (
    words
      .slice(0, 2)
      .map((w) => [...w][0] ?? '')
      .join('')
      .toUpperCase() || '?'
  );
}

/** out-of-turn-play: who put a card in its zone, for the badge; none for one's own cards. */
export function moverOf(view: TableView, card: CardView): Mover | undefined {
  if (!card.by || card.by === view.me.seatId) return undefined;
  const seat = view.seats.find((s) => s.id === card.by);
  if (!seat) return undefined;
  return { initials: initialsOf(seat.name), color: seat.color, ink: inkOn(seat.color), name: seat.name };
}
