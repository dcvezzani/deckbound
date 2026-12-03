import { create } from 'zustand';
import { parseSlot, type TableView, type ZoneView } from '@vct/shared';

/** Sheets owned by the Deckbound table screen (deck, setup and settings sheets still use the shared `useUI` store). */
export type DeckSheet =
  | { kind: 'pile'; zone: string }
  | { kind: 'peek'; zone: string }
  | { kind: 'turn'; seat: string }
  | { kind: 'mode' }
  | { kind: 'addZone' }
  | { kind: 'addExisting' }
  | { kind: 'zoneEdit'; zone: string }
  | { kind: 'zoneRemove'; zone: string; slot?: string }
  | { kind: 'newArea' }
  | { kind: 'renameArea' }
  | { kind: 'cardInfo'; h: string }
  | { kind: 'deal'; zone: string };

export interface DragInfo {
  hs: string[];
  from: string;
  x: number;
  y: number;
  /** The drop target under the finger (a `data-t` value). */
  hover: string | null;
}

export interface Toast {
  id: number;
  text: string;
  loud?: boolean;
}

interface DeckUI {
  /** The area shown; null = the table's first area. */
  area: string | null;
  /** The seat whose side of the table is shown; null = my own. */
  viewSeat: string | null;
  sel: { zone: string | null; hs: string[] };
  drag: DragInfo | null;
  /** The zone opened as a drop lens while carrying cards. */
  lens: string | null;
  /** Where the finger was when the lens opened: it opens under the finger. */
  lensAt: { x: number; y: number } | null;
  /** A pile fanned out in place as a row (open after a scrub along it, or Select all) until a press elsewhere. */
  openPile: string | null;
  /** Where the fan opens (the finger that opened it, or the pile's middle). */
  openPileAt: { x: number; y: number } | null;
  /** The area map: opened by a tap, or by holding a dragged card in a top corner. */
  map: 'tap' | 'drag' | null;
  /** The card shown large while scrubbing. */
  loupe: string | null;
  /** Where the large card goes: above or below the scrubbed cards, sized to the room there. */
  loupeBox: { top: number; width: number } | null;
  /** Telescoping focus: the last card scrubbed and where the finger lifted; the row stays magnified around it. */
  focus: { zone: string; h: string; x: number; y: number } | null;
  /** While cards are selected: scrubbing paints the selection (on) or only telescopes and magnifies (off). */
  paint: boolean;
  sheet: DeckSheet | null;
  toasts: Toast[];
  setSheet(s: DeckSheet | null): void;
  toast(text: string, loud?: boolean): void;
  clearSel(): void;
}

let toastId = 0;

export const useDeck = create<DeckUI>((set, get) => ({
  area: null,
  viewSeat: null,
  sel: { zone: null, hs: [] },
  drag: null,
  lens: null,
  lensAt: null,
  openPile: null,
  openPileAt: null,
  map: null,
  loupe: null,
  loupeBox: null,
  focus: null,
  paint: true,
  sheet: null,
  toasts: [],
  setSheet: (sheet) => set({ sheet }),
  toast: (text, loud) => {
    const id = ++toastId;
    set({ toasts: [...get().toasts, { id, text, loud }].slice(-3) });
    setTimeout(() => set({ toasts: get().toasts.filter((t) => t.id !== id) }), loud ? 5000 : 3200);
  },
  clearSel: () => set({ sel: { zone: null, hs: [] } }),
}));

export function resetDeckUI() {
  useDeck.setState({
    area: null,
    viewSeat: null,
    sel: { zone: null, hs: [] },
    drag: null,
    lens: null,
    openPile: null,
    map: null,
    loupe: null,
    loupeBox: null,
    focus: null,
    paint: true,
    sheet: null,
  });
}

// ---------------------------------------------------------------------------
// Derived helpers
// ---------------------------------------------------------------------------

/** The seat whose side of the table is shown: the chosen one, else mine, else (spectators) the first occupied seat. */
export function shownSeatOf(view: TableView, viewSeat: string | null): string | null {
  if (viewSeat && view.seats.some((s) => s.id === viewSeat)) return viewSeat;
  return view.me.seatId ?? view.seats.find((s) => s.playerId)?.id ?? null;
}

export function currentArea(view: TableView, area: string | null) {
  return view.areas.find((a) => a.id === area) ?? view.areas[0];
}

/** One entry of an area: a zone (a shared zone, the viewed seat's copy, or one seat's pinned copy) or every seat's copies together. */
export type AreaItem =
  | { kind: 'zone'; slot: string; zone: ZoneView; owned: boolean }
  | { kind: 'group'; slot: string; name: string; zones: ZoneView[] }
  /** compact-zones-by-player: consecutive every-player zones, shown together by player. */
  | { kind: 'players'; groups: { slot: string; name: string; zones: ZoneView[] }[] };

/** What an area shows for the given seat, in order (see parseSlot for the slot forms). */
export function areaItems(view: TableView, areaId: string | null, seat: string | null): AreaItem[] {
  const a = currentArea(view, areaId);
  if (!a) return [];
  const seatIdx = new Map(view.seats.map((s, i) => [s.id, i]));
  const out: AreaItem[] = [];
  for (const slot of a.slots) {
    const p = parseSlot(slot, view.zones);
    if (p.kind === 'zone') {
      const z = view.zones.find((x) => x.id === p.zone);
      if (z) out.push({ kind: 'zone', slot, zone: z, owned: false });
      continue;
    }
    const copies = view.zones
      .filter((z) => z.kind === 'player' && z.group === p.group)
      .sort((x, y) => (seatIdx.get(x.seatId!) ?? 0) - (seatIdx.get(y.seatId!) ?? 0));
    if (!copies.length) continue;
    if (p.kind === 'all') out.push({ kind: 'group', slot, name: copies[0].name, zones: copies });
    else if (p.kind === 'seat') {
      const z = copies.find((c) => c.seatId === p.seatId);
      if (z) out.push({ kind: 'zone', slot, zone: z, owned: true });
    } else
      out.push({
        kind: 'zone',
        slot,
        zone: copies.find((c) => c.seatId === seat) ?? copies[0],
        owned: false,
      });
  }
  // every-player zones that follow each other become one block, shown by player
  const merged: AreaItem[] = [];
  for (const it of out) {
    const last = merged[merged.length - 1];
    if (it.kind === 'group' && last?.kind === 'players') last.groups.push(it);
    else if (it.kind === 'group') merged.push({ kind: 'players', groups: [it] });
    else merged.push(it);
  }
  return merged;
}

/** The zones of one area item (a players block expands to every copy). */
export function itemZones(it: AreaItem): ZoneView[] {
  if (it.kind === 'zone') return [it.zone];
  if (it.kind === 'group') return it.zones;
  return it.groups.flatMap((g) => g.zones);
}

/** Every zone an area shows for the given seat, in order (every-copy blocks expanded). */
export function areaZones(view: TableView, areaId: string | null, seat: string | null): ZoneView[] {
  return areaItems(view, areaId, seat).flatMap(itemZones);
}

export const handOf = (view: TableView, seatId: string | null | undefined) =>
  seatId ? view.zones.find((z) => z.kind === 'hand' && z.seatId === seatId) : undefined;

export function seatName(view: TableView, seatId: string | null | undefined) {
  return view.seats.find((s) => s.id === seatId)?.name || 'Someone';
}

export function playerLabel(view: TableView, playerId: string) {
  if (playerId === view.me.playerId) return 'You';
  return (
    view.seats.find((s) => s.playerId === playerId)?.name ??
    view.spectators.find((s) => s.playerId === playerId)?.name ??
    'Someone'
  );
}

/** How a zone is named to people: "Sally's hand", "your hand", "Fred's Bank", "Draw". */
export function zoneTitle(view: TableView, z: ZoneView | undefined, forMe = true): string {
  if (!z) return 'a zone';
  const mine = z.seatId && z.seatId === view.me.seatId;
  if (z.kind === 'hand') return mine && forMe ? 'your hand' : `${seatName(view, z.seatId)}'s hand`;
  if (z.kind === 'player')
    return mine && forMe ? `your ${z.name}` : `${seatName(view, z.seatId)}'s ${z.name}`;
  return z.name;
}
