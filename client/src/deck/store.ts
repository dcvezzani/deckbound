import { create } from 'zustand';
import { parseSlot, type TableView, type ZoneView } from '@vct/shared';
import { onRenamed } from '../store/table';

/** Sheets owned by the Deckbound table screen (deck, setup and settings sheets still use the shared `useUI` store). */
export type DeckSheet =
  /** move-selection-here: any zone's actions sheet (a pile, or a zone's header) */
  | { kind: 'zone'; zone: string }
  | { kind: 'peek'; zone: string }
  | { kind: 'turn'; seat: string }
  | { kind: 'mode' }
  | { kind: 'addZone' }
  | { kind: 'addExisting' }
  | { kind: 'zoneEdit'; zone: string; slot?: string }
  | { kind: 'zoneRemove'; zone: string; slot?: string }
  | { kind: 'newArea' }
  | { kind: 'renameArea' }
  | { kind: 'cardInfo'; h: string }
  | { kind: 'deal'; zone: string }
  | { kind: 'zonesMove' }
  /** zone-group-edits */
  | { kind: 'zonesEdit' }
  | { kind: 'removeEmpty' }
  /** zone-library-groups: save the picked zones to My zones; the bar's overflow menu */
  | { kind: 'saveZones' }
  | { kind: 'zonesMore' }
  /** log-rewind: confirm going back to the table right after log entry `to` */
  | { kind: 'rewind'; to: number }
  /** text-zones: write a text zone's text */
  | { kind: 'text'; zone: string }
  /** dice-zones: roll for another player */
  | { kind: 'rollFor'; zone?: string; seat?: string };

export interface DragInfo {
  hs: string[];
  from: string;
  x: number;
  y: number;
  /** The drop target under the finger (a `data-t` value). */
  hover: string | null;
  /** zone-arrival-face: the carried cards were turned over for this move. */
  turned?: boolean;
}

export interface Toast {
  id: number;
  text: string;
  loud?: boolean;
}

/** multi-zone-selection: selected cards in the order they were picked, each with its zone. */
export type SelItem = { zone: string; h: string };
export type Sel = { items: SelItem[] };
export const NO_SEL: Sel = { items: [] };

/** The selected cards in a zone, in picking order. */
export const selIn = (sel: Sel, zone: string): string[] =>
  sel.items.filter((i) => i.zone === zone).map((i) => i.h);
/** The zones with selected cards, in the order they were first picked from. */
export const selZones = (sel: Sel): string[] => [...new Set(sel.items.map((i) => i.zone))];
export const selHs = (sel: Sel): string[] => sel.items.map((i) => i.h);
export const selHas = (sel: Sel, h: string): boolean => sel.items.some((i) => i.h === h);
/** Adds the card or takes it out; other zones' picks stay. */
export function toggleSel(sel: Sel, zone: string, h: string): Sel {
  return selHas(sel, h)
    ? { items: sel.items.filter((i) => i.h !== h) }
    : { items: [...sel.items, { zone, h }] };
}
/** more-menu-stays-open: picks whose cards got fresh handles keep being picked. */
export function renameSel(sel: Sel, renamed: Record<string, string>): Sel {
  if (!sel.items.some((i) => renamed[i.h])) return sel;
  return { items: sel.items.map((i) => (renamed[i.h] ? { ...i, h: renamed[i.h] } : i)) };
}
/** Only the picks still in their zone. */
export function pruneSel(sel: Sel, cardsIn: (zone: string) => string[] | undefined): Sel {
  const items = sel.items.filter((i) => cardsIn(i.zone)?.includes(i.h));
  return items.length === sel.items.length ? sel : { items };
}

interface DeckUI {
  /** The area shown; null = the table's first area. */
  area: string | null;
  /** private-cards-entry: my private cards were just pulled in: show their area once it arrives */
  goPrivate: boolean;
  /** The seat whose side of the table is shown; null = my own. */
  viewSeat: string | null;
  sel: Sel;
  /** move-zone-groups: the area slots picked while editing (cleared on leaving edit mode, changing area, or moving them away). */
  zoneSel: string[];
  drag: DragInfo | null;
  /** The zone opened as a drop lens while carrying cards. */
  lens: string | null;
  /** Where the finger was when the lens opened: it opens under the finger. */
  lensAt: { x: number; y: number } | null;
  /** in-place-drop: the drop spot shown in the zone itself while carrying cards, and where its caret is drawn. */
  place: {
    zone: string;
    index: number;
    bar: { x: number; y: number; len: number; vertical: boolean };
  } | null;
  /** free-zone-arrange: where carried cards will land in the free zone under the finger (pixels of its box). */
  freeDrop: {
    zone: string;
    box: { w: number; h: number };
    card: { w: number; h: number };
    spots: { x: number; y: number }[];
    guides: ({ x: number } | { y: number })[];
    grid: boolean;
  } | null;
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
  /** overlapping-columns: the column being scrubbed down its cards, drawn in front of its neighbours. */
  ogFront: string | null;
  /** overlapping-columns: the column picked while scrubbing along the headers. */
  ogPick: string | null;
  /** hands-dock: the hand pane given most of the dock's width while viewing another side (null: the viewed one). */
  handFocus: string | null;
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
  goPrivate: false,
  viewSeat: null,
  sel: NO_SEL,
  zoneSel: [],
  drag: null,
  lens: null,
  lensAt: null,
  place: null,
  freeDrop: null,
  openPile: null,
  openPileAt: null,
  map: null,
  loupe: null,
  loupeBox: null,
  focus: null,
  ogFront: null,
  ogPick: null,
  handFocus: null,
  paint: true,
  sheet: null,
  toasts: [],
  setSheet: (sheet) => set({ sheet }),
  toast: (text, loud) => {
    const id = ++toastId;
    set({ toasts: [...get().toasts, { id, text, loud }].slice(-3) });
    setTimeout(() => set({ toasts: get().toasts.filter((t) => t.id !== id) }), loud ? 5000 : 3200);
  },
  clearSel: () => set({ sel: NO_SEL }),
}));

export function resetDeckUI() {
  useDeck.setState({
    area: null,
    goPrivate: false,
    viewSeat: null,
    sel: NO_SEL,
    zoneSel: [],
    drag: null,
    lens: null,
    place: null,
    freeDrop: null,
    openPile: null,
    map: null,
    loupe: null,
    loupeBox: null,
    focus: null,
    ogFront: null,
    ogPick: null,
    handFocus: null,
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

/**
 * One entry of an area: a shared zone, or a run of per-player zones shown by player (player-rows-everywhere): every
 * per-player slot is a group holding the copies it shows (every player's copies, the shown player's copy, or one
 * pinned player's copy), and consecutive groups form one block of player rows.
 */
export type AreaItem =
  /** `short`: titled with the zone's own name (a per-player viewed copy drawn as a zone). */
  | { kind: 'zone'; slot: string; zone: ZoneView; short?: boolean }
  | { kind: 'group'; slot: string; name: string; zones: ZoneView[] }
  | { kind: 'players'; groups: { slot: string; name: string; zones: ZoneView[] }[] };

type ZoneItem = Extract<AreaItem, { kind: 'zone' }>;
type ZoneRun =
  | { kind: 'zone'; item: ZoneItem; at: number; newRow: boolean }
  | { kind: 'compact'; items: ZoneItem[]; at: number; newRow: boolean }
  | { kind: 'overlap'; items: ZoneItem[]; at: number; newRow: boolean }
  | { kind: 'players'; item: Extract<AreaItem, { kind: 'players' }>; at: number; newRow: boolean };

/** dice-fill-space: a compact dice zone that wraps its 4 to 9 dice into the space beside its neighbors. */
export function fillsLine(z: ZoneView): boolean {
  if (z.layout !== 'dice' || !z.compact || !z.dice) return false;
  const n = z.dice.dice.reduce((sum, e) => sum + e.count, 0);
  return n >= 4 && n <= 9;
}

/**
 * zone-rows-and-width: an area's items in display order, with two or more compact zones in a row gathered into one
 * run (they sit close together); dice that fill a line stay out of it, as a run breaks as one block. A zone set to start a new row also starts a new run.
 */
export function zoneRuns(items: AreaItem[]): ZoneRun[] {
  const out: ZoneRun[] = [];
  items.forEach((it, at) => {
    if (it.kind === 'group') return;
    if (it.kind === 'players') {
      out.push({ kind: 'players', item: it, at, newRow: !!it.groups[0]?.zones[0]?.newRow });
      return;
    }
    const newRow = !!it.zone.newRow;
    const prev = out[out.length - 1];
    // overlapping-columns: two or more overlapping columns in a row form one overlapped group
    const overlaps = (z: ZoneView) => !!z.overlap && z.layout === 'column';
    if (overlaps(it.zone)) {
      if (
        !newRow &&
        prev &&
        (prev.kind === 'overlap' || (prev.kind === 'zone' && overlaps(prev.item.zone)))
      ) {
        if (prev.kind === 'overlap') prev.items.push(it);
        else
          out[out.length - 1] = { kind: 'overlap', items: [prev.item, it], at: prev.at, newRow: prev.newRow };
      } else out.push({ kind: 'zone', item: it, at, newRow });
      return;
    }
    if (
      it.zone.compact &&
      !fillsLine(it.zone) &&
      !newRow &&
      prev &&
      (prev.kind === 'compact' ||
        (prev.kind === 'zone' &&
          prev.item.zone.compact &&
          !prev.item.zone.overlap &&
          !fillsLine(prev.item.zone)))
    ) {
      if (prev.kind === 'compact') prev.items.push(it);
      else
        out[out.length - 1] = { kind: 'compact', items: [prev.item, it], at: prev.at, newRow: prev.newRow };
      return;
    }
    out.push({ kind: 'zone', item: it, at, newRow });
  });
  return out;
}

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
      if (z) out.push({ kind: 'zone', slot, zone: z });
      continue;
    }
    const copies = view.zones
      .filter((z) => z.kind === 'player' && z.group === p.group)
      .sort((x, y) => (seatIdx.get(x.seatId!) ?? 0) - (seatIdx.get(y.seatId!) ?? 0));
    if (!copies.length) continue;
    const shown =
      p.kind === 'all'
        ? copies
        : p.kind === 'seat'
          ? copies.filter((c) => c.seatId === p.seatId)
          : [copies.find((c) => c.seatId === seat) ?? copies[0]];
    // per-area-zone-views: a slot this area draws as zones is one ordinary zone per shown copy
    if (a.asZones?.includes(slot))
      for (const z of shown) out.push({ kind: 'zone', slot, zone: z, short: p.kind === 'viewed' });
    else if (shown.length) out.push({ kind: 'group', slot, name: copies[0].name, zones: shown });
  }
  // per-player zones that follow each other become one block, shown by player (shared zones split runs)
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

// more-menu-stays-open: the selection follows cards I flipped, rotated or reversed out of my sight
onRenamed((renamed) => useDeck.setState((s) => ({ sel: renameSel(s.sel, renamed) })));
