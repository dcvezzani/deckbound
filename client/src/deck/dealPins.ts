/**
 * deal-pins: the Deal sheet's pinned Cards each and Face, kept on this device per table and pile.
 * A key present means the field is pinned; its value is the last one dealt with.
 */
export interface DealPins {
  count?: number;
  face?: 'down' | 'up';
}

const KEY = 'deckbound.dealPins';

function readAll(): Record<string, DealPins> {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? '{}');
    return v && typeof v === 'object' && !Array.isArray(v) ? v : {};
  } catch {
    return {};
  }
}

export function loadDealPins(tableId: string, zoneId: string): DealPins {
  const p = readAll()[`${tableId}/${zoneId}`];
  if (!p || typeof p !== 'object') return {};
  const out: DealPins = {};
  if (typeof p.count === 'number' && Number.isFinite(p.count))
    out.count = Math.max(1, Math.min(500, Math.round(p.count)));
  if (p.face === 'down' || p.face === 'up') out.face = p.face;
  return out;
}

export function saveDealPins(tableId: string, zoneId: string, pins: DealPins): void {
  try {
    const all = readAll();
    const k = `${tableId}/${zoneId}`;
    if (pins.count === undefined && pins.face === undefined) delete all[k];
    else all[k] = pins;
    localStorage.setItem(KEY, JSON.stringify(all));
  } catch {
    /* storage unavailable */
  }
}
