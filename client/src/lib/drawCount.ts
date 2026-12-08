/**
 * draw-count: the number of cards a pile's Draw takes. A player's own pick is kept on this device per table and per
 * player (a shared phone keeps one per person); otherwise the table's default applies, else 1.
 */
import { create } from 'zustand';

const key = (table: string, player: string) => `deckbound.drawCount.${table}.${player}`;
const memory = new Map<string, number>();

/** Bumped on every change, so the Draw button shows the new count at once. */
export const useDrawCount = create<{ version: number }>(() => ({ version: 0 }));

const valid = (n: number) => Number.isInteger(n) && n >= 1 && n <= 20;

/** The player's own count at this table, or null when they haven't picked one. */
export function getDrawCount(table: string, player: string): number | null {
  const k = key(table, player);
  try {
    const raw = localStorage.getItem(k);
    if (raw !== null) {
      const n = Number(raw);
      return valid(n) ? n : null;
    }
  } catch {
    /* storage blocked: this page's memory */
  }
  return memory.get(k) ?? null;
}

/** Keep the player's own count (1 to 20), or drop it (null) to follow the table's default. */
export function setDrawCount(table: string, player: string, n: number | null): void {
  const k = key(table, player);
  if (n === null || !valid(n)) memory.delete(k);
  else memory.set(k, n);
  try {
    if (n === null || !valid(n)) localStorage.removeItem(k);
    else localStorage.setItem(k, String(n));
  } catch {
    /* kept in memory only */
  }
  useDrawCount.setState((s) => ({ version: s.version + 1 }));
}

/** The count Draw uses: the player's own, else the table's default, else 1. */
export function drawCountFor(view: {
  id: string;
  me: { playerId: string };
  settings: { drawCount?: number };
}): number {
  return getDrawCount(view.id, view.me.playerId) ?? view.settings.drawCount ?? 1;
}
