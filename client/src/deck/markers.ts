/**
 * fading-player-markers: which cards show their player marker. A card another player moved shows it for
 * MARKER_MS after the move lands on this screen (a timer per move); Show markers (this device only) shows them all.
 */
import { create } from 'zustand';
import { onRenamed } from '../store/table';

export const MARKER_MS = 5000;
const KEY = 'deckbound.showMarkers';

function readShowAll(): boolean {
  try {
    return localStorage.getItem(KEY) === '1';
  } catch {
    return false;
  }
}

interface Markers {
  /** card handle -> when its marker clears */
  recent: Record<string, number>;
  showAll: boolean;
  setShowAll: (on: boolean) => void;
}

export const useMarkers = create<Markers>((set) => ({
  recent: {},
  showAll: readShowAll(),
  setShowAll: (on) => {
    try {
      if (on) localStorage.setItem(KEY, '1');
      else localStorage.removeItem(KEY);
    } catch {
      /* storage unavailable: on for this visit only */
    }
    set({ showAll: on });
  },
}));

/** Cards another player just moved: their markers show until `now + ms`, then clear on their own. */
export function noteMoved(handles: string[], now = Date.now(), ms = MARKER_MS) {
  if (!handles.length) return;
  const until = now + ms;
  useMarkers.setState((s) => {
    const recent = { ...s.recent };
    for (const h of handles) recent[h] = until;
    return { recent };
  });
  setTimeout(() => expire(), ms + 20);
}

/** Drops the markers whose time is up. */
export function expire(now = Date.now()) {
  useMarkers.setState((s) => {
    const left = Object.entries(s.recent).filter(([, t]) => t > now);
    return left.length === Object.keys(s.recent).length ? s : { recent: Object.fromEntries(left) };
  });
}

/** Whether this card's marker shows now. */
export function markerShown(s: Pick<Markers, 'recent' | 'showAll'>, h: string, now = Date.now()): boolean {
  return s.showAll || (s.recent[h] ?? 0) > now;
}

// a card whose handle changed (flipped out of sight) keeps its timer
onRenamed((map) => {
  useMarkers.setState((s) => {
    let changed = false;
    const recent = { ...s.recent };
    for (const [from, to] of Object.entries(map))
      if (recent[from] !== undefined) {
        recent[to] = recent[from];
        delete recent[from];
        changed = true;
      }
    return changed ? { recent } : s;
  });
});
