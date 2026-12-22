/** free-zone-arrange: how this device snaps in free zones whose Snap is Default. */
export interface SnapPrefs {
  cards: boolean;
  grid: boolean;
}

const KEYS = { cards: 'deckbound.snapCards', grid: 'deckbound.snapGrid' } as const;
const DEFAULTS: SnapPrefs = { cards: true, grid: false };
const memory: Partial<SnapPrefs> = {};

/** The device switches; missing = snap to cards on, grid off. */
export function getSnapPrefs(): SnapPrefs {
  const read = (k: keyof SnapPrefs): boolean => {
    try {
      const raw = localStorage.getItem(KEYS[k]);
      if (raw === 'on') return true;
      if (raw === 'off') return false;
    } catch {
      /* storage blocked: fall back to this page's memory */
    }
    return memory[k] ?? DEFAULTS[k];
  };
  return { cards: read('cards'), grid: read('grid') };
}

export function setSnapPref(k: keyof SnapPrefs, on: boolean): void {
  memory[k] = on;
  try {
    localStorage.setItem(KEYS[k], on ? 'on' : 'off');
  } catch {
    /* kept in memory only */
  }
}

/** What a zone snaps to: its Snap setting, or the device switches for Default. */
export function snapFor(zone: { snap?: 'default' | 'off' | 'cards' | 'grid' }, device: SnapPrefs): SnapPrefs {
  switch (zone.snap) {
    case 'off':
      return { cards: false, grid: false };
    case 'cards':
      return { cards: true, grid: false };
    case 'grid':
      return { cards: true, grid: true };
    default:
      return device;
  }
}
