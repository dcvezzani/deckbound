import type { LogView } from '@vct/shared';

/**
 * log-turn-markers: for each played entry (by id), the cards that player has
 * played since the most recent turn entry. Entries before the first turn entry
 * get no count.
 */
export function turnPlayCounts(log: readonly LogView[]): Map<number, number> {
  const out = new Map<number, number>();
  let totals: Map<string, number> | null = null;
  for (const e of log) {
    if (e.kind === 'turn') {
      totals = new Map();
      continue;
    }
    if (!e.played || !totals) continue;
    const key = e.actor ?? '';
    const n = (totals.get(key) ?? 0) + e.played;
    totals.set(key, n);
    out.set(e.id, n);
  }
  return out;
}
