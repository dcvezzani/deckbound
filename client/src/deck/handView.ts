import { create } from 'zustand';
import type { HandView } from '@vct/shared';

/** collapsible-hands: a player's own hand view; `default` follows the table's. */
export type HandChoice = 'default' | HandView;

const key = (tableId: string) => `deckbound.handView.${tableId}`;

export function readHandChoice(tableId: string): HandChoice {
  try {
    const v = localStorage.getItem(key(tableId));
    return v === 'open' || v === 'collapsed' || v === 'auto' ? v : 'default';
  } catch {
    return 'default';
  }
}

interface HandUI {
  /** The table the choice below belongs to. */
  table: string | null;
  choice: HandChoice;
  /** The chevron's quick toggle, for the moment (an open is dropped by a press outside the hand). */
  manual: 'open' | 'collapsed' | null;
  /** Shown open for a moment because cards arrived. */
  flash: boolean;
  /** A press inside the hand while it flashed open: it stays open until a press outside. */
  hold: boolean;
  /** When a drag of mine last ended on my hand (my own drops do not flash it open). */
  droppedAt: number;
  load(tableId: string): void;
  choose(tableId: string, c: HandChoice): void;
}

export const useHand = create<HandUI>((set, get) => ({
  table: null,
  choice: 'default',
  manual: null,
  flash: false,
  hold: false,
  droppedAt: 0,
  load: (tableId) => {
    if (get().table !== tableId)
      set({ table: tableId, choice: readHandChoice(tableId), manual: null, flash: false, hold: false });
  },
  choose: (tableId, c) => {
    try {
      if (c === 'default') localStorage.removeItem(key(tableId));
      else localStorage.setItem(key(tableId), c);
    } catch {
      /* the choice still holds until the page reloads */
    }
    set({ table: tableId, choice: c, manual: null });
  },
}));

/** The view a player's hand follows: their own choice, else the table's default (missing = open). */
export function effectiveHandView(choice: HandChoice, tableDefault: HandView | undefined): HandView {
  return choice === 'default' ? (tableDefault ?? 'open') : choice;
}

/** Whether the hand shows as a thin bar. */
export function handCollapsed(o: {
  view: HandView;
  count: number;
  manual: 'open' | 'collapsed' | null;
  /** open for the moment: carrying a card over it, cards just arrived, or held open */
  temp: boolean;
}): boolean {
  if (o.temp) return false;
  if (o.manual) return o.manual === 'collapsed';
  return o.view === 'collapsed' || (o.view === 'auto' && o.count === 0);
}
