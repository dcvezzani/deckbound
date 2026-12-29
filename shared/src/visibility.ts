import type { CardInst, TableState, Zone } from './table.js';

/** Index of instance id → zone id. */
export function locate(state: TableState): Map<string, string> {
  const m = new Map<string, string>();
  for (const zid of state.zoneOrder) for (const c of state.zones[zid].cards) m.set(c, zid);
  return m;
}

export function seatOfPlayer(state: TableState, playerId: string | null | undefined) {
  if (!playerId) return undefined;
  return state.seats.find((s) => s.playerId === playerId);
}

export function handZoneId(seatId: string): string {
  return `hand:${seatId}`;
}

/** Owner player of a hand or per-player zone, or null for shared zones / empty seats. */
export function zoneOwner(state: TableState, zone: Zone): string | null {
  if (zone.kind === 'shared' || !zone.seatId) return null;
  return state.seats.find((s) => s.id === zone.seatId)?.playerId ?? null;
}

/** Can `viewer` see the face of card `card` that lies in `zone`? */
export function canSee(state: TableState, viewer: string | null, card: CardInst, zone: Zone): boolean {
  if (card.shownTo.includes('*')) return true;
  if (viewer && (card.shownTo.includes(viewer) || card.peekedBy.includes(viewer))) return true;
  // Show: a player looking at a hand or a zone's hidden cards sees them while the view lasts
  if (viewer && state.views?.some((v) => v.player === viewer && v.zone === zone.id)) return true;
  if (zone.kind === 'hand') return viewer !== null && zoneOwner(state, zone) === viewer;
  return card.faceUp;
}

/** Visible to everyone at the table (including spectators)? */
export function isPublic(card: CardInst, zone: Zone): boolean {
  if (card.shownTo.includes('*')) return true;
  // per-player zones follow the ordinary face rules, like shared zones
  return zone.kind !== 'hand' && card.faceUp;
}

export function perPlayerZoneId(group: string, seatId: string): string {
  return `${group}:${seatId}`;
}

/**
 * The board's slots in order: every shared zone, and each per-player group once (as its first copy).
 * Arranging indexes into this list on both server and client.
 */
export function boardSlots<Z extends { id: string; kind: string; group?: string }>(zones: Z[]): Z[] {
  const seen = new Set<string>();
  const out: Z[] = [];
  for (const z of zones) {
    if (z.kind === 'shared') out.push(z);
    else if (z.kind === 'player' && z.group && !seen.has(z.group)) {
      seen.add(z.group);
      out.push(z);
    }
  }
  return out;
}

export function playerName(state: TableState, playerId: string | null | undefined): string {
  if (!playerId) return 'Someone';
  const seat = state.seats.find((s) => s.playerId === playerId);
  if (seat) return seat.name;
  return state.spectators.find((s) => s.playerId === playerId)?.name ?? 'Someone';
}

/** All player ids currently at the table (seated + spectators). */
export function participants(state: TableState): string[] {
  const ids = state.seats.map((s) => s.playerId).filter((p): p is string => !!p);
  return ids.concat(state.spectators.map((s) => s.playerId));
}

/** The area slot a zone occupies: its own id, or its per-player group. */
export function slotOf(zone: { id: string; kind: string; group?: string }): string {
  return zone.kind === 'player' && zone.group ? zone.group : zone.id;
}

/**
 * per-player-zones-in-areas: what an area slot shows.
 * - `<shared zone id>`: that zone
 * - `<group>`: the copy of the seat whose side is being viewed
 * - `<group>:*`: every seat's copy, together
 * - `<group>:<seatId>`: that seat's copy (the copy's own zone id)
 */
export type ParsedSlot = { kind: 'viewed' | 'all' | 'seat'; group: string; seatId?: string } | { kind: 'zone'; zone: string };

export function parseSlot(slot: string, zones: Record<string, { kind: string }> | { id: string; kind: string }[]): ParsedSlot {
  const i = slot.indexOf(':');
  if (i < 0) {
    const z = Array.isArray(zones) ? zones.find((x) => x.id === slot) : zones[slot];
    return z && z.kind === 'shared' ? { kind: 'zone', zone: slot } : { kind: 'viewed', group: slot };
  }
  const group = slot.slice(0, i);
  const rest = slot.slice(i + 1);
  return rest === '*' ? { kind: 'all', group } : { kind: 'seat', group, seatId: rest };
}

/** The shared zone id or per-player group a slot belongs to (any form). */
export function slotGroup(slot: string): string {
  const i = slot.indexOf(':');
  return i < 0 ? slot : slot.slice(0, i);
}

/** The slot string for a zone shown as the viewed copy, every copy, or one seat's copy. */
export function slotFor(zone: { id: string; kind: string; group?: string }, copies: string = 'viewed'): string {
  if (zone.kind !== 'player' || !zone.group) return zone.id;
  if (copies === 'all') return `${zone.group}:*`;
  if (copies !== 'viewed') return perPlayerZoneId(zone.group, copies);
  return zone.group;
}

/**
 * move-zone-groups: an area's slots after moving the picked ones together, in their order: one place earlier or later
 * (picks not next to each other are first gathered at the first pick, or the last for later), or to an index among the rest.
 */
export function groupOrder(slots: string[], picked: string[], to: { step: -1 | 1 } | { index: number }): string[] {
  const want = new Set(picked);
  const picks = slots.filter((x) => want.has(x));
  const rest = slots.filter((x) => !want.has(x));
  if (!picks.length) return slots;
  let at: number;
  if ('index' in to) at = Math.min(to.index, rest.length);
  else {
    const first = slots.indexOf(picks[0]);
    const last = slots.indexOf(picks[picks.length - 1]);
    const together = last - first === picks.length - 1;
    const before = (i: number) => slots.slice(0, i).filter((x) => !want.has(x)).length;
    if (to.step < 0) at = together ? Math.max(0, first - 1) : before(first);
    else at = together ? Math.min(rest.length, first + 1) : before(last);
  }
  return [...rest.slice(0, at), ...picks, ...rest.slice(at)];
}

/**
 * zone-move-far: the index (among the slots not picked) halfway from the picks to the first or last place: half the
 * remaining places, rounded up, so it always moves unless they are there already.
 */
export function halfwayIndex(slots: string[], picked: string[], dir: -1 | 1): number {
  const want = new Set(picked);
  const rest = slots.filter((x) => !want.has(x)).length;
  const picks = slots.filter((x) => want.has(x));
  if (!picks.length) return 0;
  const at = slots.indexOf(picks[dir < 0 ? 0 : picks.length - 1]);
  const before = slots.slice(0, at).filter((x) => !want.has(x)).length;
  return dir < 0 ? Math.floor(before / 2) : Math.ceil((before + rest) / 2);
}
