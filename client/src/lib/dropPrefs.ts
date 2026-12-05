/** in-place-drop: how this device places carried cards when a zone's Drop spot is Default. */
export type DropMode = 'inplace' | 'lens';

const KEY = 'deckbound.dropMode';
let memory: DropMode | null = null;

/** The device default; missing = the lens (the behaviour before in-place dropping). */
export function getDropMode(): DropMode {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw === 'inplace' || raw === 'lens') return raw;
  } catch {
    /* storage blocked: fall back to this page's memory */
  }
  return memory ?? 'lens';
}

export function setDropMode(m: DropMode): void {
  memory = m;
  try {
    localStorage.setItem(KEY, m);
  } catch {
    /* kept in memory only */
  }
}

/** The mode a zone uses: piles always the lens; otherwise its Drop spot, or the device default for Default. */
export function dropMode(zone: { layout: string; drop?: 'default' | 'inplace' | 'lens' }, deviceDefault: DropMode): DropMode {
  if (zone.layout !== 'column' && zone.layout !== 'spread') return 'lens';
  return zone.drop && zone.drop !== 'default' ? zone.drop : deviceDefault;
}
