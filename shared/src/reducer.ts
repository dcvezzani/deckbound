import { cardLabel } from './cards.js';
import {
  MAX_SEATS,
  FREE_Y_MAX,
  rotNorm,
  UNDO_WINDOW_MS,
  UNDOABLE,
  ZONE_TEXT_MAX,
  type AnyAction,
  type Area,
  type CardInst,
  type Counter,
  type LogEntry,
  type Participant,
  type Seat,
  type TableDeck,
  type TableSettings,
  type TableState,
  type Zone,
  DEFAULT_IDLE_DAYS,
  holdsCards,
} from './table.js';
import { DEFAULT_DICE, diceBefore, diceToRoll, effectivePicks, entryOf, onlyDice, rollLine, rollText, tidyDice, type DiceRoll, type DiceSet } from './dice.js';
import { boardSlots, canSee, groupOrder, handZoneId, isPublic, locate, parseSlot, perPlayerZoneId, playerName, seatOfPlayer, slotFor, slotGroup, slotOf, zoneOwner } from './visibility.js';
import type { PlanTarget } from './setups.js';

export interface Rng {
  /** Uniform integer in [0, maxExclusive). */
  int(maxExclusive: number): number;
}

export interface Ctx {
  now: number;
  rng: Rng;
  /** Player ids with a live connection (used for turn passing and host designation). */
  connected: ReadonlySet<string>;
}

export type Anim =
  | { kind: 'move'; actor: string | null; items: { card: string; from: string; to: string }[] }
  | { kind: 'flip'; actor: string | null; cards: string[] }
  | { kind: 'shuffle'; actor: string | null; zone: string }
  | { kind: 'roll'; actor: string | null; zone: string; dice: string[] }
  | { kind: 'deal'; actor: string | null; items: { card: string; from: string; to: string }[] };

export interface ReduceResult {
  state: TableState;
  /** Cards that moved, flipped or were reordered by randomness: hidden handles for these must be regenerated. */
  touched: Set<string>;
  anims: Anim[];
  /** A message for the acting player only (e.g. "Deck is empty"). */
  notice?: string;
}

export class ActionError extends Error {
  constructor(
    public code: string,
    message: string,
  ) {
    super(message);
  }
}

const fail = (code: string, message: string): never => {
  throw new ActionError(code, message);
};

const ZONE_COLORS = ['#2f6f4f', '#6b4f2f', '#2f4f6f', '#5f2f6f', '#6f2f3f', '#4f6f2f'];

// ---------------------------------------------------------------------------
// Construction
// ---------------------------------------------------------------------------

export interface CreateTableOptions {
  id: string;
  name: string;
  host: Participant;
  seatLimit: number | null;
  visibility: 'public' | 'private';
  spectatorsAllowed: boolean;
  hasPassword: boolean;
  now: number;
  /** Starting layout: 'standard' adds a Discard pile and a Table spread; 'blank' adds nothing. */
  layout?: 'standard' | 'blank';
}

export function createTableState(o: CreateTableOptions): TableState {
  const settings: TableSettings = {
    name: o.name,
    seatLimit: o.seatLimit,
    visibility: o.visibility,
    spectatorsAllowed: o.spectatorsAllowed,
    openHands: false,
    playersMaySwitchMode: false,
    idleDays: DEFAULT_IDLE_DAYS,
    locked: false,
    hasPassword: o.hasPassword,
  };
  const s: TableState = {
    id: o.id,
    createdAt: o.now,
    hostId: o.host.playerId,
    settings,
    mode: 'realtime',
    turn: { active: null, direction: 1 },
    seats: [],
    spectators: [],
    zones: {},
    zoneOrder: [],
    cards: {},
    decks: {},
    counters: [],
    notes: '',
    log: [],
    logSeq: 0,
    seeRequests: [],
    vacated: [],
    idSeq: 0,
    seatedOrder: [],
    guests: [],
    zoneLayoutVersion: 1,
    areas: [],
    areaLocks: {},
    views: [],
  };
  s.areas.push({ id: nextId(s, 'a'), name: 'Main', slots: [] });
  if ((o.layout ?? 'standard') === 'standard') {
    addZone(s, { name: 'Discard', layout: 'pile', x: 0.7, y: 0.1 });
    addZone(s, { name: 'Table', layout: 'spread', x: 0.05, y: 0.45 });
  }
  const n = o.seatLimit ?? 1;
  for (let i = 0; i < n; i++) addSeat(s);
  s.seats[0].playerId = o.host.playerId;
  s.seats[0].name = o.host.name;
  s.seats[0].color = o.host.color;
  s.seatedOrder.push(o.host.playerId);
  log(s, o.now, o.host.playerId, `${o.host.name} created the table`, 'system');
  return s;
}

/**
 * One-time upgrade of a stored table (zone-arrangement): the board used to show every pile in a
 * row at the top, then the other zones, each group sorted by y, then x; zoneOrder now drives it.
 * Re-sorting once that way keeps an existing table looking the same.
 * Idempotent; returns the same object.
 */
export function migrateState(s: TableState): TableState {
  if (!s.seeRequests) s.seeRequests = []; // request-hand-view: tables saved before it existed
  // take-cards-without-asking: tables saved with pending take requests drop them
  delete (s as { requests?: unknown }).requests;
  if (!s.guests) s.guests = []; // pass-and-play
  if (s.settings.idleDays === undefined) s.settings.idleDays = DEFAULT_IDLE_DAYS; // async-turns
  // custom-dice: dice zones first held counts by kind
  for (const z of Object.values(s.zones)) if (z.dice) z.dice = tidyDice(z.dice);
  // areas: tables saved before areas existed get one area holding every board zone
  if (!s.areaLocks) s.areaLocks = {};
  if (!s.views) s.views = [];
  if (!s.areas || !s.areas.length) {
    s.areas = [{ id: nextId(s, 'a'), name: 'Main', slots: boardSlots(s.zoneOrder.map((id) => s.zones[id]).filter(Boolean)).map(slotOf) }];
  }
  if ((s.zoneLayoutVersion ?? 0) >= 1) return s;
  const shared = s.zoneOrder
    .filter((id) => s.zones[id]?.kind === 'shared')
    .map((id, i) => ({ id, i, z: s.zones[id] }))
    .sort((a, b) => Number(b.z.layout === 'pile') - Number(a.z.layout === 'pile') || a.z.y - b.z.y || a.z.x - b.z.x || a.i - b.i)
    .map((e) => e.id);
  let k = 0;
  s.zoneOrder = s.zoneOrder.map((id) => (s.zones[id]?.kind === 'shared' ? shared[k++] : id));
  s.zoneLayoutVersion = 1;
  return s;
}

function nextId(s: TableState, prefix: string): string {
  s.idSeq += 1;
  return `${prefix}${s.idSeq}`;
}

function addSeat(s: TableState): Seat {
  const seat: Seat = { id: nextId(s, 's'), playerId: null, name: '', color: '#888888' };
  s.seats.push(seat);
  const zid = handZoneId(seat.id);
  s.zones[zid] = {
    id: zid,
    name: 'Hand',
    kind: 'hand',
    seatId: seat.id,
    layout: 'spread',
    color: '#333333',
    x: 0,
    y: 0,
    cards: [],
    pos: {},
  };
  s.zoneOrder.push(zid);
  // per-player-zones: a copy of every per-player zone for the new seat, after the group's last copy
  for (const g of groupsOf(s)) {
    const first = s.zones[g.ids[0]];
    const copy: Zone = { ...structuredClone(first), id: perPlayerZoneId(g.group, seat.id), seatId: seat.id, cards: [], pos: {} };
    clearDice(copy);
    s.zones[copy.id] = copy;
    s.zoneOrder.splice(s.zoneOrder.indexOf(g.ids[g.ids.length - 1]) + 1, 0, copy.id);
  }
  return seat;
}

/** Per-player groups in board order, each with its copies' ids in zoneOrder order. */
function groupsOf(s: TableState): { group: string; ids: string[] }[] {
  const m = new Map<string, string[]>();
  for (const id of s.zoneOrder) {
    const z = s.zones[id];
    if (z?.kind !== 'player' || !z.group) continue;
    if (!m.has(z.group)) m.set(z.group, []);
    m.get(z.group)!.push(id);
  }
  return [...m.entries()].map(([group, ids]) => ({ group, ids }));
}

/** Copies of the per-player zone `z` belongs to (just `z` for any other zone). */
function copiesOf(s: TableState, z: Zone): Zone[] {
  if (z.kind !== 'player' || !z.group) return [z];
  return s.zoneOrder.map((id) => s.zones[id]).filter((x) => x?.kind === 'player' && x.group === z.group);
}

/** Keeps each per-player group's copies together (at its first copy's place), in seat order. */
export function normalizeOrder(s: TableState) {
  const seatIdx = new Map(s.seats.map((x, i) => [x.id, i]));
  const done = new Set<string>();
  const out: string[] = [];
  for (const id of s.zoneOrder) {
    const z = s.zones[id];
    if (z?.kind !== 'player' || !z.group) {
      out.push(id);
      continue;
    }
    if (done.has(z.group)) continue;
    done.add(z.group);
    out.push(
      ...s.zoneOrder
        .filter((x) => s.zones[x]?.kind === 'player' && s.zones[x].group === z.group)
        .sort((a, b) => (seatIdx.get(s.zones[a].seatId!) ?? 0) - (seatIdx.get(s.zones[b].seatId!) ?? 0)),
    );
  }
  s.zoneOrder = out;
}

function removeSeat(s: TableState, seatId: string) {
  const zid = handZoneId(seatId);
  const own = Object.values(s.zones).filter((z) => z.seatId === seatId);
  if (own.some((z) => z.cards.length)) fail('SEAT_HAS_CARDS', 'That seat still holds cards');
  s.seats = s.seats.filter((x) => x.id !== seatId);
  for (const z of own) delete s.zones[z.id];
  s.zoneOrder = s.zoneOrder.filter((z) => z !== zid && s.zones[z]);
  pruneAreaRefs(s); // a slot showing this seat's copy goes with it
  s.vacated = s.vacated.filter((v) => v.seatId !== seatId);
  if (s.turn.active === seatId) s.turn.active = null;
}

/** dice-zones: forgets what a zone's dice read and its last roll (its dice stay). */
function clearDice(z: Zone) {
  delete z.diceValues;
  delete z.lastRoll;
}

/** dice-zones: sets a zone's dice; the dice that stay keep what they read. */
function setDice(z: Zone, dice: DiceSet, from?: Record<string, string>) {
  const old = z.dice;
  z.dice = tidyDice(structuredClone(dice));
  if (!z.diceValues) return;
  // split-dice-colors: a die that was split off takes what it read along
  if (from && old) {
    const values = z.diceValues;
    z.diceValues = Object.fromEntries([...diceBefore(old, z.dice, from)].flatMap(([id, was]) => (was in values ? [[id, values[was]] as const] : [])));
  }
  const kept = onlyDice(z.dice, Object.keys(z.diceValues)).filter((id) => z.diceValues![id] <= entryOf(z.dice!, id)!.sides).map((id) => [id, z.diceValues![id]] as const);
  if (kept.length) z.diceValues = Object.fromEntries(kept);
  else delete z.diceValues;
}

/** split-dice-colors: players' picks follow the dice that were split off. */
function movePicks(s: TableState, zone: string, old: DiceSet, next: DiceSet, from: Record<string, string>) {
  const players = s.dicePicks?.[zone];
  if (!players) return;
  const before = [...diceBefore(old, next, from)];
  for (const [p, dice] of Object.entries(players)) {
    const kept = before.filter(([, was]) => dice.includes(was)).map(([id]) => id);
    if (dice.length && !kept.length) delete players[p];
    else players[p] = onlyDice(next, kept);
  }
}

/** dice-zones: a zone that changes kind drops its dice, or starts with the default ones. */
function diceForKind(z: Zone) {
  clearDice(z);
  if (z.layout === 'dice') z.dice = structuredClone(DEFAULT_DICE);
  else delete z.dice;
}

/** dice-zones: picks keep only dice that still exist; a player left with none of theirs is back on the table default. */
function prunePicks(s: TableState) {
  if (!s.dicePicks) return;
  const sets = new Map(Object.values(s.zones).flatMap((z) => (z.layout === 'dice' && z.dice ? [[slotOf(z), z.dice] as const] : [])));
  for (const [zone, players] of Object.entries(s.dicePicks)) {
    const set = sets.get(zone);
    for (const [p, dice] of Object.entries(players)) {
      const kept = set ? onlyDice(set, dice) : [];
      if (!set || (dice.length && !kept.length)) delete players[p];
      else players[p] = kept;
    }
    if (!Object.keys(players).length) delete s.dicePicks[zone];
  }
}

function addZone(
  s: TableState,
  o: { name: string; layout: Zone['layout']; color?: string; x?: number; y?: number; width?: Zone['width']; newRow?: boolean; compact?: boolean; overlap?: boolean; drop?: Zone['drop']; snap?: Zone['snap']; face?: Zone['face']; h?: number; lockH?: boolean; slots?: Zone['slots']; slotSnap?: boolean; text?: string; dice?: DiceSet; perPlayer?: boolean; area?: string; copies?: string; as?: 'zones' },
  /** Where to put it in the order: the end (default), after a zone, or with the leading piles. */
  place: { after: string } | 'pileRow' | 'end' = 'end',
): Zone {
  const id = nextId(s, 'z');
  const z: Zone = {
    id,
    name: o.name,
    kind: 'shared',
    seatId: null,
    layout: o.layout,
    color: o.color ?? ZONE_COLORS[s.idSeq % ZONE_COLORS.length],
    x: o.x ?? 0.1,
    y: o.y ?? 0.1,
    cards: [],
    pos: {},
  };
  if (o.width) z.width = o.width;
  if (o.newRow) z.newRow = true;
  if (o.compact) z.compact = true;
  if (o.overlap) z.overlap = true;
  if (o.drop) z.drop = o.drop;
  if (o.snap && o.layout === 'free') z.snap = o.snap;
  if (o.layout === 'free' && o.h) z.h = o.h;
  if (o.layout === 'free' && o.lockH && o.h) z.lockH = true;
  if (o.layout === 'free' && o.slots?.length) z.slots = o.slots.map((p) => ({ ...p }));
  if (o.layout === 'free' && o.slotSnap === false) z.slotSnap = false;
  if (o.layout === 'text' && o.text) z.text = o.text;
  if (o.layout === 'dice') z.dice = tidyDice(structuredClone(o.dice ?? DEFAULT_DICE));
  if (o.face && holdsCards(o.layout)) z.face = o.face;
  s.zones[id] = z;
  let at = s.zoneOrder.length;
  if (place === 'pileRow') {
    // after the run of piles at the start of the shared order (where the old board showed piles)
    const firstOther = s.zoneOrder.findIndex((zid) => s.zones[zid]?.kind === 'shared' && s.zones[zid].layout !== 'pile');
    if (firstOther >= 0) at = firstOther;
  } else if (place !== 'end') {
    const i = s.zoneOrder.indexOf(place.after);
    if (i >= 0) at = i + 1;
  }
  if (o.perPlayer) {
    // per-player-zones: one copy per seat, adjacent in the order; `id` names the group
    if (!s.seats.length) fail('NO_SEATS', 'Per-player zones need at least one seat');
    delete s.zones[id];
    const copies = s.seats.map((seat) => ({ ...structuredClone(z), id: perPlayerZoneId(id, seat.id), kind: 'player' as const, seatId: seat.id, group: id }));
    for (const c of copies) s.zones[c.id] = c;
    s.zoneOrder.splice(at, 0, ...copies.map((c) => c.id));
    if (o.copies && o.copies !== 'viewed' && o.copies !== 'all' && !s.seats.some((x) => x.id === o.copies)) fail('NO_SEAT', 'That seat no longer exists');
    const slot = slotFor(copies[0], o.copies);
    placeSlot(s, slot, o.area, place);
    if (o.as === 'zones') {
      const a = (o.area && s.areas.find((x) => x.id === o.area)) || s.areas[0];
      if (a) showAs(a, slot, 'zones');
    }
    return copies[0];
  }
  s.zoneOrder.splice(at, 0, id);
  placeSlot(s, id, o.area, place);
  return z;
}

/** Puts a new zone's slot in an area (the given one, else the first): at the end, or after the leading piles. */
function placeSlot(s: TableState, slot: string, areaId: string | undefined, place: { after: string } | 'pileRow' | 'end') {
  if (!s.areas?.length) return;
  const a = (areaId && s.areas.find((x) => x.id === areaId)) || s.areas[0];
  if (a.slots.includes(slot)) return;
  let at = a.slots.length;
  if (place === 'pileRow') {
    const first = a.slots.findIndex((sl) => s.zones[sl]?.layout !== 'pile');
    if (first >= 0) at = first;
  } else if (place !== 'end') {
    const i = a.slots.indexOf(place.after);
    if (i >= 0) at = i + 1;
  }
  a.slots.splice(at, 0, slot);
}

/** per-area-zone-views: draw one of an area's slots as zones, or by player (the default). */
function showAs(a: Area, slot: string, as: 'players' | 'zones') {
  const rest = (a.asZones ?? []).filter((x) => x !== slot);
  if (as === 'zones') rest.push(slot);
  if (rest.length) a.asZones = rest;
  else delete a.asZones;
}

/** per-area-zone-views: an area's As zones list keeps only slots it still shows. */
function tidyAsZones(s: TableState) {
  for (const a of s.areas) if (a.asZones) {
    const kept = a.asZones.filter((x) => a.slots.includes(x));
    if (kept.length) a.asZones = kept;
    else delete a.asZones;
  }
}

/** Areas that show `zone`, in any form (for a per-player zone: its viewed copy, every copy or any one copy). */
export function areasOf(s: TableState, zone: Zone): Area[] {
  const g = slotOf(zone);
  return s.areas.filter((a) => a.slots.some((sl) => slotGroup(sl) === g));
}

/** Drops slots (of every form), views and counters that refer to zones that no longer exist. */
/** private-cards-per-player-pile: the table's per-player private pile group, while its zones exist. */
function privatePileGroup(s: TableState): string | undefined {
  const g = s.settings.privateGroup;
  return g && Object.values(s.zones).some((z) => z.group === g) ? g : undefined;
}

/** zone-group-edits: the zone an area slot shows (a per-player group's first copy). */
function slotZone(s: TableState, slot: string): Zone | undefined {
  const g = slotGroup(slot);
  return s.zones[g] ?? s.zoneOrder.map((id) => s.zones[id]).find((z) => z?.kind === 'player' && z.group === g);
}

/** zone-group-edits: "Pyramid" -> "Pyramid 2" (or the next number no zone on the table has); a trailing number is replaced. */
function copyName(s: TableState, name: string, strip = true): string {
  const taken = new Set(Object.values(s.zones).map((z) => z.name));
  const base = (strip && name.replace(/ \d+$/, '')) || name;
  for (let n = 2; ; n++) {
    const suffix = ` ${n}`;
    const out = base.slice(0, 40 - suffix.length) + suffix;
    if (!taken.has(out)) return out;
  }
}

function pruneAreaRefs(s: TableState) {
  const live = new Set(Object.values(s.zones).map(slotOf));
  const keep = (sl: string) => {
    if (!live.has(slotGroup(sl))) return false;
    // one seat's copy goes when that copy does (the seat left the table)
    return !sl.includes(':') || sl.endsWith(':*') || !!s.zones[sl];
  };
  for (const a of s.areas) a.slots = a.slots.filter(keep);
  tidyAsZones(s);
  s.views = s.views.filter((v) => s.zones[v.zone]);
}

function log(
  s: TableState,
  at: number,
  actor: string | null,
  text: string,
  kind: LogEntry['kind'] = 'action',
  privateText?: Record<string, string>,
  cardAction = false,
) {
  s.logSeq += 1;
  const e: LogEntry = { id: s.logSeq, at, actor, text, kind };
  if (privateText && Object.keys(privateText).length) e.privateText = privateText;
  if (cardAction) e.cardAction = true;
  s.log.push(e);
  if (s.log.length > 500) s.log.splice(0, s.log.length - 500);
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function defOf(s: TableState, c: CardInst) {
  const d = s.decks[c.deckId]?.defs.find((x) => x.id === c.defId);
  return d ?? { name: 'Unknown card' };
}

export function nameOfCard(s: TableState, c: CardInst): string {
  return cardLabel(defOf(s, c), c.copyNo, c.copyOf);
}

function listNames(s: TableState, ids: string[]): string {
  const names = ids.map((i) => nameOfCard(s, s.cards[i]));
  if (names.length <= 4) return names.join(', ');
  return `${names.slice(0, 3).join(', ')} and ${names.length - 3} more`;
}

function plural(n: number, word = 'card') {
  return `${n} ${word}${n === 1 ? '' : 's'}`;
}

/** Description of cards for the public log: names only if every card is public after the action. */
function publicDesc(s: TableState, ids: string[], loc: Map<string, string>): string {
  const allPublic = ids.every((i) => isPublic(s.cards[i], s.zones[loc.get(i)!]));
  return allPublic ? listNames(s, ids) : plural(ids.length);
}

/** Private log text for each participant who can see all of the cards but for whom they are not public. */
function privateDescs(
  s: TableState,
  ids: string[],
  loc: Map<string, string>,
  make: (viewer: string, names: string) => string,
): Record<string, string> {
  const out: Record<string, string> = {};
  if (ids.every((i) => isPublic(s.cards[i], s.zones[loc.get(i)!]))) return out;
  const viewers = new Set<string>();
  for (const seat of s.seats) if (seat.playerId) viewers.add(seat.playerId);
  for (const v of viewers) {
    if (ids.every((i) => canSee(s, v, s.cards[i], s.zones[loc.get(i)!]))) out[v] = make(v, listNames(s, ids));
  }
  return out;
}

/** Counter, text and dice zones hold no cards. */
function noCards(to: Zone) {
  if (to.layout === 'counters') fail('COUNTER_ZONE', 'Cards cannot go in a counter zone');
  if (to.layout === 'text') fail('NOT_A_CARD_ZONE', 'Cards cannot go in a text zone');
  if (to.layout === 'dice') fail('NOT_A_CARD_ZONE', 'Cards cannot go in a dice zone');
}

/** "<area> › <zone>" for the first area showing the zone, else its name. */
function zonePlace(s: TableState, zone: Zone): string {
  const slot = slotOf(zone);
  const area = s.areas.find((a) => a.slots.some((sl) => slotGroup(sl) === slot));
  return area ? `${area.name} › ${zone.name}` : zone.name;
}

function zoneLabel(s: TableState, zone: Zone): string {
  if (zone.kind === 'player') {
    const owner = zoneOwner(s, zone);
    if (owner) return `${playerName(s, owner)}'s ${zone.name}`;
    const idx = s.seats.findIndex((x) => x.id === zone.seatId);
    return `seat ${idx + 1}'s ${zone.name}`;
  }
  if (zone.kind === 'hand') {
    const owner = zoneOwner(s, zone);
    if (owner) return `${playerName(s, owner)}'s hand`;
    const idx = s.seats.findIndex((x) => x.id === zone.seatId);
    return `seat ${idx + 1}'s hand`;
  }
  return zone.name;
}

function getArea(s: TableState, id: string): Area {
  return s.areas.find((a) => a.id === id) ?? fail('NO_AREA', 'That area is gone');
}

function getZone(s: TableState, id: string): Zone {
  return s.zones[id] ?? fail('NO_ZONE', 'That zone no longer exists');
}

function clearReveal(c: CardInst) {
  c.shownTo = [];
  c.shownBy = null;
  c.peekedBy = [];
}

/** Removes cards from wherever they are. Returns their previous zone ids. */
function detach(s: TableState, ids: string[], loc: Map<string, string>): Map<string, string> {
  const from = new Map<string, string>();
  const set = new Set(ids);
  for (const id of ids) {
    const z = loc.get(id) ?? fail('NO_CARD', 'That card is no longer there');
    from.set(id, z);
  }
  for (const zid of new Set(from.values())) {
    const z = s.zones[zid];
    z.cards = z.cards.filter((c) => !set.has(c));
    for (const c of ids) delete z.pos[c];
  }
  for (const id of ids) loc.delete(id);
  return from;
}

function insert(s: TableState, zone: Zone, ids: string[], index: number | undefined, loc: Map<string, string>) {
  const at = index === undefined ? (zone.layout === 'pile' ? 0 : zone.cards.length) : Math.min(index, zone.cards.length);
  zone.cards.splice(at, 0, ...ids);
  for (const id of ids) loc.set(id, zone.id);
}

/** free-zone-group-tools: back-to-back moves within this time share one log line and one Undo. */
export const MOVE_MERGE_MS = 10_000;

/**
 * free-zone-group-tools: `order` with the picked cards gathered into one run (their order kept): at the end (front),
 * the start (back), where the highest picked card was (top) or where the lowest was (bottom).
 */
export function layerOrder(order: string[], picked: Set<string>, to: 'front' | 'top' | 'bottom' | 'back'): string[] {
  const sel = order.filter((c) => picked.has(c));
  const rest = order.filter((c) => !picked.has(c));
  let at: number;
  if (to === 'front') at = rest.length;
  else if (to === 'back') at = 0;
  else {
    const idx = order.flatMap((c, i) => (picked.has(c) ? [i] : []));
    const anchor = to === 'top' ? idx[idx.length - 1] : idx[0];
    // the unselected cards below the anchor stay below the run
    at = order.slice(0, anchor).filter((c) => !picked.has(c)).length;
  }
  return [...rest.slice(0, at), ...sel, ...rest.slice(at)];
}

/**
 * pile-top-stays-on-top: the order several cards are stacked in on a pile, top first. The carried list is turned over as
 * a whole (a hand's, spread's or column's last card and a free zone's frontmost card were drawn on top), then each run
 * that came from a pile is turned back so that pile's top card stays on top.
 */
export function pileStackOrder(s: TableState, ids: string[], loc: Map<string, string>): string[] {
  const rev = [...ids].reverse();
  const out: string[] = [];
  for (let i = 0; i < rev.length; ) {
    const z = loc.get(rev[i]);
    let j = i + 1;
    while (j < rev.length && loc.get(rev[j]) === z) j++;
    const run = rev.slice(i, j);
    if (z && s.zones[z]?.layout === 'pile') run.reverse();
    out.push(...run);
    i = j;
  }
  return out;
}

function resolveCards(s: TableState, ids: string[]): string[] {
  const uniq = [...new Set(ids)];
  for (const id of uniq) if (!s.cards[id]) fail('NO_CARD', 'That card is no longer there');
  return uniq;
}

function isOwnHand(s: TableState, zone: Zone, actor: string | null) {
  return zone.kind === 'hand' && actor !== null && zoneOwner(s, zone) === actor;
}

/** A hand zone owned by someone other than the actor (and actually occupied). */
function isOthersHand(s: TableState, zone: Zone, actor: string | null) {
  if (zone.kind !== 'hand') return false;
  const owner = zoneOwner(s, zone);
  return owner !== null && owner !== actor;
}

/**
 * card-rotation: turn cards by `by` steps or set them to `to`. Exactly one must be given. Returns true when it set them upright.
 * A rotation of 0 is stored as no field at all.
 */
function turnCards(s: TableState, ids: string[], a: { by?: number; to?: number }, touched: Set<string>): boolean {
  if ((a.by === undefined) === (a.to === undefined) || a.by === 0) fail('BAD_ACTION', 'Say how far to rotate, or to set upright');
  for (const id of ids) {
    const c = s.cards[id];
    const next = a.to !== undefined ? a.to : rotNorm((c.rot ?? 0) + a.by!);
    if (next === 0) delete c.rot;
    else c.rot = next;
    touched.add(id);
  }
  return a.to === 0;
}

/** A hand or per-player zone of another seated player: the hand rules for taking and handling apply. */
function isOthersOwned(s: TableState, zone: Zone, actor: string | null) {
  if (zone.kind === 'shared') return false;
  const owner = zoneOwner(s, zone);
  return owner !== null && owner !== actor;
}

/** "That card is in Sam's hand" / "That is Sam's Tableau" */
function othersZoneError(s: TableState, z: Zone, card = false): never {
  const owner = playerName(s, zoneOwner(s, z));
  if (z.kind === 'hand') return fail('OTHERS_HAND', card ? `That card is in ${owner}'s hand` : "That is another player's hand");
  return fail('OTHERS_HAND', card ? `That card is in ${owner}'s ${z.name}` : `That is ${owner}'s ${z.name}`);
}

/**
 * async-turns: the next seat with a player in the turn direction, whether or not that player is connected.
 * turn-pill-markers: exported so the client's turn pill names the same next player.
 */
export function nextSeat(
  s: { seats: { id: string; playerId: string | null }[]; turn: { direction: 1 | -1 } },
  from: string | null,
  steps = 1,
): string | null {
  const n = s.seats.length;
  if (!n) return null;
  let idx = from ? s.seats.findIndex((x) => x.id === from) : -1;
  if (idx < 0) idx = s.turn.direction === 1 ? -1 : 0;
  let remaining = steps;
  for (let i = 1; i <= n * (steps + 1); i++) {
    const cand = s.seats[(((idx + i * s.turn.direction) % n) + n) % n];
    if (cand.playerId) {
      remaining -= 1;
      if (remaining === 0) return cand.id;
    }
  }
  return from;
}

function activePlayerName(s: TableState) {
  const seat = s.seats.find((x) => x.id === s.turn.active);
  return seat?.playerId ? seat.name : 'nobody';
}

function createInstances(s: TableState, deck: TableDeck): string[] {
  const ids: string[] = [];
  for (const def of deck.defs) {
    for (let n = 1; n <= def.count; n++) {
      const id = `${deck.id}:${def.id}:${n}`;
      s.cards[id] = {
        id,
        deckId: deck.id,
        defId: def.id,
        copyNo: n,
        copyOf: def.count,
        faceUp: false,
        shownTo: [],
        shownBy: null,
        peekedBy: [],
      };
      ids.push(id);
    }
  }
  return ids;
}

function removeDeckInstances(s: TableState, deckId: string) {
  const ids = new Set(Object.values(s.cards).filter((c) => c.deckId === deckId).map((c) => c.id));
  for (const z of Object.values(s.zones)) {
    z.cards = z.cards.filter((c) => !ids.has(c));
    for (const c of ids) delete z.pos[c];
  }
  for (const id of ids) delete s.cards[id];
  return ids;
}

// ---------------------------------------------------------------------------
// Authorization
// ---------------------------------------------------------------------------

/** Area edits: the actor must hold the lock of the area (areaEdit on). Anyone at the table may take a free lock. */
const AREA_EDIT = new Set(['zoneAdd', 'zoneUpdate', 'zoneHeight', 'zoneSlots', 'zoneSetPerPlayer', 'zoneRemove', 'zoneMove', 'zonesMove', 'zonesDuplicate', 'zonesEdit', 'zonesRemoveEmpty', 'zonesAdd', 'areaUpdate', 'areaRemove', 'areaMove', 'slotAdd', 'slotRemove', 'slotShow']);

/** The areas an area edit touches; the actor must hold the lock of one of them. */
function editAreas(s: TableState, action: AnyAction): string[] {
  switch (action.type) {
    case 'zoneAdd':
      return [action.area ?? s.areas[0]?.id].filter((x): x is string => !!x);
    case 'zoneMove':
      if (action.area) return [action.area];
      return s.zones[action.zone] ? areasOf(s, s.zones[action.zone]).map((a) => a.id) : [];
    case 'zoneUpdate':
    case 'zoneHeight':
    case 'zoneSlots':
    case 'zoneSetPerPlayer':
    case 'zoneRemove':
      return s.zones[action.zone] ? areasOf(s, s.zones[action.zone]).map((a) => a.id) : [];
    case 'zonesMove':
    case 'zonesDuplicate':
    case 'zonesEdit':
    case 'zonesRemoveEmpty':
    case 'zonesAdd':
    case 'areaUpdate':
    case 'areaRemove':
    case 'areaMove':
    case 'slotAdd':
    case 'slotRemove':
    case 'slotShow':
      return [action.area];
    default:
      return [];
  }
}

const ADMIN = new Set([
  'applySetup',
  'reverse',
  'skip',
  'setHost',
  'settings',
  'moveSeat',
  'resolveVacated',
  'clearSeat',
  'reset',
  'unloadDeck',
]);

/** Out-of-turn safe actions: they change no shared zone and no other player's zone. */
const ALWAYS_ALLOWED = new Set([
  // dice-zones: a player's own selection, seen only by them until someone rolls for them
  'dicePick',
  // marker-placement: only where markers are drawn
  'markerSpot',
  'seeAsk',
  'seeRespond',
  'seeCancel',
  'show',
  'unshow',
  'peek',
  'unpeek',
  'counterAdd',
  'counterChange',
  'counterSet',
  'counterRemove',
  'setNotes',
  'zoneText',
  'undo',
  'rewind',
]);

export function authorize(s: TableState, action: AnyAction, actor: string | null, loc: Map<string, string>) {
  if (actor === null) return; // system action
  const seat = seatOfPlayer(s, actor);
  const isHost = s.hostId === actor;
  if (!seat) fail('SPECTATOR', 'Spectators cannot change the table');
  if (ADMIN.has(action.type)) {
    // private-cards: a player may also remove their own private cards
    if (action.type === 'unloadDeck' && s.decks[action.deck]?.private && s.decks[action.deck].ownerId === actor) return;
    if (!isHost) fail('NOT_HOST', 'Only the host can do that');
    return;
  }
  if (AREA_EDIT.has(action.type)) {
    const areas = editAreas(s, action);
    // a zone in no area (or a hand) can be edited by anyone; otherwise the actor must be editing one of its areas
    if (areas.length && !areas.some((a) => s.areaLocks[a] === actor)) {
      const held = areas.map((a) => s.areaLocks[a]).find((p) => p);
      const area = s.areas.find((a) => a.id === areas[0]);
      if (held) fail('AREA_LOCKED', `${playerName(s, held)} is editing ${area?.name ?? 'that area'}`);
      fail('NOT_EDITING', `Tap Edit on ${area?.name ?? 'the area'} first`);
    }
    // move-zone-groups: the destination area must not be held by another player
    if (action.type === 'zonesMove' && 'area' in action.to) {
      const held = s.areaLocks[action.to.area];
      const dest = s.areas.find((a) => a.id === (action.to as { area: string }).area);
      if (held && held !== actor) fail('AREA_LOCKED', `${playerName(s, held)} is editing ${dest?.name ?? 'that area'}`);
    }
    return;
  }
  if (['areaAdd', 'areaEdit', 'view', 'unview', 'pullPrivate'].includes(action.type)) return;
  // anyone seated can switch the mode or make it someone's turn (the client confirms first; everyone is told)
  if (action.type === 'setMode' || action.type === 'setActive') return;
  if (action.type === 'endTurn') {
    if (s.mode !== 'turn') fail('NOT_TURN_MODE', 'The table is in real-time mode');
    if (s.turn.active !== seat!.id) fail('NOT_YOUR_TURN', `It's ${activePlayerName(s)}'s turn`);
    return;
  }
  // dice-zones: under Strict what counts is whose roll it is, not who taps
  if (action.type === 'diceRoll') {
    if (s.mode === 'turn' && s.settings.turnRule === 'strict' && s.turn.active !== (action.as ?? seat!.id)) fail('NOT_YOUR_TURN', `It's ${activePlayerName(s)}'s turn`);
    return;
  }
  // out-of-turn-play: only the Strict turn rule keeps the table to the active player
  if (s.mode !== 'turn' || s.settings.turnRule !== 'strict' || ALWAYS_ALLOWED.has(action.type) || s.turn.active === seat!.id) return;
  // Turn-based mode, not the active player: allow only changes confined to the actor's own hand.
  const own = (zid: string | undefined) => !!zid && !!s.zones[zid] && isOwnHand(s, s.zones[zid], actor);
  let confined = false;
  switch (action.type) {
    case 'move':
      confined = own(action.to) && action.cards.every((c) => own(loc.get(c)));
      break;
    case 'flip':
    case 'rotate':
    case 'reverseCards':
    case 'arrangeCards':
    case 'layerCards':
      confined = action.cards.every((c) => own(loc.get(c)));
      break;
    case 'flipZone':
    case 'rotateZone':
    case 'reverseZone':
    case 'shuffle':
    case 'cut':
      confined = own(action.zone) && !(action.type === 'cut' && action.mode === 'split');
      break;
    default:
      confined = false;
  }
  if (!confined) fail('NOT_YOUR_TURN', `It's ${activePlayerName(s)}'s turn`);
}

// ---------------------------------------------------------------------------
// The reducer
// ---------------------------------------------------------------------------

export function reduce(prev: TableState, action: AnyAction, actor: string | null, ctx: Ctx): ReduceResult {
  const s: TableState = structuredClone(prev);
  const loc = locate(s);
  const touched = new Set<string>();
  const anims: Anim[] = [];
  const res: ReduceResult = { state: s, touched, anims };
  const who = playerName(s, actor);
  const now = ctx.now;

  authorize(s, action, actor, loc);
  // out-of-turn-play: cards placed by a player's move remember their seat; any other way into a zone forgets it
  const placedBy = new Set<string>();
  const actorSeat = seatOfPlayer(s, actor)?.id;

  const doMove = (
    ids: string[],
    to: Zone,
    opts: { index?: number; face?: 'up' | 'down'; faces?: Record<string, 'up' | 'down'>; pos?: { x: number; y: number }; positions?: Record<string, { x: number; y: number }> },
  ) => {
    noCards(to);
    const from = detach(s, ids, loc);
    for (const id of ids) {
      const c = s.cards[id];
      clearReveal(c);
      // zone-arrival-face: the zone's face wins over the move's
      const face = to.face ?? opts.faces?.[id] ?? opts.face;
      if (face) c.faceUp = face === 'up';
      touched.add(id);
      if (from.get(id) !== to.id) {
        if (to.kind !== 'hand' && actorSeat) c.by = actorSeat;
        else delete c.by;
      }
      placedBy.add(id);
    }
    insert(s, to, ids, opts.index, loc);
    if (to.layout === 'free') {
      const base = opts.pos ?? { x: 0.1, y: 0.1 };
      ids.forEach((id, i) => {
        // free-zone-arrange: the client's spot for each card wins over the cascade from `pos`
        const at = opts.positions?.[id];
        to.pos[id] = at ? { x: at.x, y: at.y } : { x: Math.min(1, base.x + i * 0.03), y: Math.min(1, base.y + i * 0.01) };
      });
    }
    anims.push({ kind: 'move', actor, items: ids.map((card) => ({ card, from: from.get(card)!, to: to.id })) });
    return from;
  };

  /** empty-seat-cleanup: the seat's hand and per-player copies go face down to one zone; the seat goes with open seating. */
  const clearSeatTo = (seat: Seat, dest: Zone, name: string, text?: string) => {
    const held = Object.values(s.zones)
      .filter((z) => z.seatId === seat.id)
      .flatMap((z) => z.cards);
    if (held.length) doMove(held, dest, { face: 'down' });
    log(s, now, actor, text ?? `${who} cleared ${name}'s seat to ${dest.name}`, 'system');
    if (s.settings.seatLimit === null && !seat.playerId) removeSeat(s, seat.id);
  };

  /** dice-zones: only a zone without cards, and no deck's home, can become a dice zone. */
  const canBeDice = (z: Zone) => {
    if (z.cards.length) fail('ZONE_NOT_EMPTY', `Empty ${z.name} before making it a dice zone`);
    const d = Object.values(s.decks).find((x) => x.homeZoneId === z.id);
    if (d) fail('DECK_HOME', `${z.name} is where ${d.name} returns to; it can't be a dice zone`);
  };

  /** Log a move in a way that reveals nothing hidden. */
  const logMove = (ids: string[], from: Map<string, string>, to: Zone, verb?: string) => {
    const fromZones = [...new Set(from.values())].map((z) => s.zones[z] ?? null);
    const desc = publicDesc(s, ids, loc);
    const toOther = isOthersHand(s, to, actor);
    const fromOwnHand = fromZones.every((z) => z && isOwnHand(s, z, actor));
    let text: string;
    let priv: Record<string, string>;
    let playedCount = 0;
    let movedCount = 0;
    const takenFrom = fromZones.length === 1 && fromZones[0] && isOthersOwned(s, fromZones[0], actor) ? fromZones[0] : null;
    if (takenFrom && !(toOther && zoneOwner(s, to) === zoneOwner(s, takenFrom))) {
      // take-cards-without-asking: no permission; the log names only what everyone could see, the taker and owner get the names
      const owner = zoneOwner(s, takenFrom);
      const ownerName = playerName(s, owner);
      const what = takenFrom.kind === 'hand' ? 'hand' : takenFrom.name;
      const dest = isOwnHand(s, to, actor) ? '' : ` to ${zoneLabel(s, to)}`;
      text = `${who} took ${desc} from ${ownerName}'s ${what}${dest}`;
      priv = privateDescs(s, ids, loc, (v, names) =>
        v === actor ? `You took ${names} from ${ownerName}'s ${what}${dest}` : v === owner ? `${who} took ${names} from your ${what}${dest}` : '',
      );
      const prevLoc = locate(prev);
      if (owner && !priv[owner] && ids.every((i) => canSee(prev, owner, prev.cards[i], prev.zones[prevLoc.get(i)!])))
        priv[owner] = `${who} took ${listNames(s, ids)} from your ${what}${dest}`;
      if (owner && !priv[owner]) priv[owner] = `${who} took ${desc} from your ${what}${dest}`;
      for (const k of Object.keys(priv)) if (!priv[k]) delete priv[k];
    } else if (fromZones.length > 1 && fromZones.some((z) => z && isOthersOwned(s, z, actor))) {
      // multi-zone-selection: one move from several zones, some another player's; each player taken from is told
      const dest = isOwnHand(s, to, actor) ? 'their hand' : zoneLabel(s, to);
      const takenZones = fromZones.filter((z): z is Zone => !!z && isOthersOwned(s, z, actor));
      const named = takenZones.map((z) => zoneLabel(s, z));
      text = `${who} moved ${desc} to ${dest}, taking from ${named.join(', ')}`;
      priv = privateDescs(s, ids, loc, (v, names) => (v === actor ? `You moved ${names} to ${isOwnHand(s, to, actor) ? 'your hand' : zoneLabel(s, to)}` : ''));
      const prevLoc = locate(prev);
      const byOwner = new Map<string, { ids: string[]; what: string[] }>();
      for (const z of takenZones) {
        const owner = zoneOwner(s, z);
        if (!owner || (toOther && zoneOwner(s, to) === owner)) continue;
        const mine = ids.filter((i) => from.get(i) === z.id);
        const e = byOwner.get(owner) ?? { ids: [], what: [] };
        e.ids.push(...mine);
        e.what.push(z.kind === 'hand' ? 'hand' : z.name);
        byOwner.set(owner, e);
      }
      for (const [owner, e] of byOwner) {
        const sees = e.ids.every((i) => canSee(prev, owner, prev.cards[i], prev.zones[prevLoc.get(i)!]));
        priv[owner] = `${who} took ${sees ? listNames(s, e.ids) : plural(e.ids.length)} from your ${e.what.join(' and ')}`;
      }
      for (const k of Object.keys(priv)) if (!priv[k]) delete priv[k];
      log(s, now, actor, text, 'action', priv, true);
      s.log[s.log.length - 1].moved = ids.length;
      if (toOther || takenZones.some((z) => z.kind === 'hand')) s.log[s.log.length - 1].announce = true;
      return;
    } else if (toOther) {
      const target = playerName(s, zoneOwner(s, to));
      text = `${who} passed ${desc} to ${target}`;
      priv = privateDescs(s, ids, loc, (_v, names) => `${who} passed you ${names}`);
      const prevLoc = locate(prev);
      if (actor && ids.every((i) => canSee(prev, actor, prev.cards[i], prev.zones[prevLoc.get(i)!])))
        priv[actor] = `You passed ${listNames(s, ids)} to ${target}`;
    } else if (isOwnHand(s, to, actor) && fromZones.every((z) => z && isOwnHand(s, z, actor))) {
      text = `${who} rearranged their hand`;
      priv = {};
    } else {
      const v = verb ?? (fromOwnHand && to.kind !== 'hand' ? 'played' : 'moved');
      const src = fromZones.length === 1 && fromZones[0] ? ` from ${zoneLabel(s, fromZones[0])}` : '';
      text = `${who} ${v} ${desc}${fromOwnHand ? '' : src} to ${zoneLabel(s, to)}`;
      priv = privateDescs(s, ids, loc, (v2, names) =>
        v2 === actor ? `You ${v} ${names}${fromOwnHand ? '' : src} to ${zoneLabel(s, to)}` : '',
      );
      for (const k of Object.keys(priv)) if (!priv[k]) delete priv[k];
      if (v === 'played') playedCount = ids.length;
      else if (v === 'moved') movedCount = ids.length;
    }
    log(s, now, actor, text, 'action', priv, true);
    if (playedCount) s.log[s.log.length - 1].played = playedCount;
    if (movedCount) s.log[s.log.length - 1].moved = movedCount;
    // hands-while-viewing: a move into or out of someone else's hand is announced to everyone
    if (toOther || (takenFrom && takenFrom.kind === 'hand')) s.log[s.log.length - 1].announce = true;
  };

  switch (action.type) {
    // ----------------------------------------------------------------- cards
    case 'move': {
      let ids = resolveCards(s, action.cards);
      const to = getZone(s, action.to);
      if (to.layout === 'pile' && ids.length > 1) ids = pileStackOrder(s, ids, loc);
      const from = doMove(ids, to, action);
      logMove(ids, from, to);
      break;
    }
    case 'flip': {
      const ids = resolveCards(s, action.cards);
      for (const id of ids) {
        const z = s.zones[loc.get(id)!];
        if (isOthersOwned(s, z, actor) && !s.settings.openHands) othersZoneError(s, z, true);
      }
      for (const id of ids) {
        s.cards[id].faceUp = !s.cards[id].faceUp;
        touched.add(id);
      }
      anims.push({ kind: 'flip', actor, cards: ids });
      const allUp = ids.every((i) => s.cards[i].faceUp);
      const desc = publicDesc(s, ids, loc);
      log(s, now, actor, `${who} flipped ${desc}${allUp ? ' face up' : ''}`, 'action', undefined, true);
      break;
    }
    case 'rotate': {
      const ids = resolveCards(s, action.cards);
      for (const id of ids) {
        const z = s.zones[loc.get(id)!];
        if (isOthersOwned(s, z, actor) && !s.settings.openHands) othersZoneError(s, z, true);
      }
      const upright = turnCards(s, ids, action, touched);
      const desc = publicDesc(s, ids, loc);
      log(s, now, actor, `${who} ${upright ? 'set' : 'rotated'} ${desc}${upright ? ' upright' : ''}`, 'action', undefined, true);
      break;
    }
    case 'reverseCards': {
      const ids = resolveCards(s, action.cards);
      for (const id of ids) {
        const z = s.zones[loc.get(id)!];
        if (isOthersOwned(s, z, actor) && !s.settings.openHands) othersZoneError(s, z, true);
      }
      // reverse-order: in each zone the selected cards swap places among the positions they occupy; the others stay put
      const byZone = new Map<string, string[]>();
      for (const id of ids) {
        const zid = loc.get(id)!;
        byZone.set(zid, [...(byZone.get(zid) ?? []), id]);
      }
      let moved = 0;
      for (const [zid, sel] of byZone) {
        if (sel.length < 2) continue;
        const z = s.zones[zid];
        const pick = new Set(sel);
        const at = z.cards.flatMap((c, i) => (pick.has(c) ? [i] : []));
        const reversed = at.map((i) => z.cards[i]).reverse();
        at.forEach((i, k) => (z.cards[i] = reversed[k]));
        for (const id of sel) touched.add(id);
        moved += sel.length;
      }
      if (!moved) break; // fewer than two cards in a zone: nothing to reverse
      log(s, now, actor, `${who} reversed ${publicDesc(s, ids, loc)}`, 'action', undefined, true);
      break;
    }
    case 'arrangeCards': {
      // free-zone-arrange: the Align tools; the client works out the spots (only it knows the card size)
      const ids = resolveCards(s, action.cards);
      const zid = loc.get(ids[0])!;
      const z = s.zones[zid];
      if (!ids.every((id) => loc.get(id) === zid) || z.layout !== 'free') fail('NOT_FREE_ZONE', 'Align cards in one free zone');
      if (isOthersOwned(s, z, actor) && !s.settings.openHands) othersZoneError(s, z, true);
      ids.forEach((id) => {
        const at = action.positions[id];
        if (!at) return;
        z.pos[id] = { x: at.x, y: at.y };
        touched.add(id);
      });
      const text = `${who} ${action.verb ?? 'aligned'} ${ids.length} card${ids.length === 1 ? '' : 's'} in ${zoneLabel(s, z)}`;
      // free-zone-group-tools: back-to-back moves by the same player in the same zone share one line
      const last = s.log[s.log.length - 1];
      const merge = action.verb === 'moved' && last && last.actor === actor && last.text === text && now - last.at <= MOVE_MERGE_MS;
      if (merge) s.log.pop();
      log(s, now, actor, text, 'action', undefined, true);
      if (merge) s.log[s.log.length - 1].replaces = last.id;
      break;
    }
    case 'layerCards': {
      // free-zone-group-tools: the selected cards become one run in the stacking order (later = drawn on top)
      const ids = resolveCards(s, action.cards);
      const zid = loc.get(ids[0])!;
      const z = s.zones[zid];
      if (!ids.every((id) => loc.get(id) === zid) || z.layout !== 'free') fail('NOT_FREE_ZONE', 'Layer cards in one free zone');
      if (isOthersOwned(s, z, actor) && !s.settings.openHands) othersZoneError(s, z, true);
      z.cards = layerOrder(z.cards, new Set(ids), action.to);
      for (const id of ids) touched.add(id);
      const n = `${ids.length} card${ids.length === 1 ? '' : 's'}`;
      const how = { front: `brought ${n} to the front`, top: `levelled ${n} with the top`, bottom: `levelled ${n} with the bottom`, back: `sent ${n} to the back` }[action.to];
      log(s, now, actor, `${who} ${how} in ${zoneLabel(s, z)}`, 'action', undefined, true);
      break;
    }
    case 'reverseZone': {
      const z = getZone(s, action.zone);
      if (isOthersOwned(s, z, actor) && !s.settings.openHands) othersZoneError(s, z);
      if (z.cards.length < 2) break;
      z.cards.reverse();
      for (const id of z.cards) touched.add(id);
      log(s, now, actor, `${who} reversed ${zoneLabel(s, z)}`, 'action', undefined, true);
      break;
    }
    case 'rotateZone': {
      const z = getZone(s, action.zone);
      if (isOthersOwned(s, z, actor) && !s.settings.openHands) othersZoneError(s, z);
      if (!z.cards.length) break;
      const ids = [...z.cards];
      const upright = turnCards(s, ids, action, touched);
      log(s, now, actor, `${who} ${upright ? 'set every card in' : 'rotated every card in'} ${zoneLabel(s, z)}${upright ? ' upright' : ''}`, 'action', undefined, true);
      break;
    }
    case 'flipZone': {
      const z = getZone(s, action.zone);
      if (isOthersOwned(s, z, actor) && !s.settings.openHands) othersZoneError(s, z);
      if (!z.cards.length) break;
      if (z.layout === 'pile' && !action.face) {
        // table-play "Card face state": turning a pile over reverses it and turns every card
        z.cards.reverse();
        for (const id of z.cards) {
          s.cards[id].faceUp = !s.cards[id].faceUp;
          touched.add(id);
        }
        anims.push({ kind: 'flip', actor, cards: [...z.cards] });
        log(s, now, actor, `${who} turned ${zoneLabel(s, z)} over`, 'action', undefined, true);
        break;
      }
      const target = action.face ? action.face === 'up' : !z.cards.every((c) => s.cards[c].faceUp);
      for (const id of z.cards) {
        s.cards[id].faceUp = target;
        touched.add(id);
      }
      anims.push({ kind: 'flip', actor, cards: [...z.cards] });
      log(s, now, actor, `${who} turned ${zoneLabel(s, z)} face ${target ? 'up' : 'down'}`, 'action', undefined, true);
      break;
    }
    case 'shuffle': {
      const z = getZone(s, action.zone);
      if (isOthersOwned(s, z, actor) && !s.settings.openHands) othersZoneError(s, z);
      const a = z.cards;
      for (let i = a.length - 1; i > 0; i--) {
        const j = ctx.rng.int(i + 1);
        [a[i], a[j]] = [a[j], a[i]];
      }
      for (const id of a) {
        clearReveal(s.cards[id]);
        touched.add(id);
      }
      z.pos = {};
      anims.push({ kind: 'shuffle', actor, zone: z.id });
      log(s, now, actor, `${who} shuffled ${zoneLabel(s, z)}`, 'action', undefined, true);
      break;
    }
    case 'cut': {
      const z = getZone(s, action.zone);
      const n = z.cards.length;
      if (n < 2) fail('TOO_FEW', 'Need at least 2 cards to cut');
      const depth = action.depth ?? 1 + ctx.rng.int(n - 1);
      if (depth >= n) fail('BAD_DEPTH', `Cut depth must be between 1 and ${n - 1}`);
      const top = z.cards.slice(0, depth);
      for (const id of z.cards) touched.add(id);
      if (action.mode === 'split') {
        const nz = addZone(s, { name: `${z.name} (cut)`, layout: 'pile', x: Math.min(0.9, z.x + 0.15), y: z.y }, { after: z.id });
        z.cards = z.cards.slice(depth);
        nz.cards = top;
        for (const id of top) loc.set(id, nz.id);
        anims.push({ kind: 'move', actor, items: top.map((card) => ({ card, from: z.id, to: nz.id })) });
        log(s, now, actor, `${who} cut ${zoneLabel(s, z)} into two piles (${depth} cards)`, 'action', undefined, true);
      } else {
        z.cards = z.cards.slice(depth).concat(top);
        anims.push({ kind: 'shuffle', actor, zone: z.id });
        log(s, now, actor, `${who} cut ${zoneLabel(s, z)} at ${depth}`, 'action', undefined, true);
      }
      break;
    }
    case 'draw': {
      const src = getZone(s, action.zone);
      const seat = seatOfPlayer(s, actor);
      const to = action.to ? getZone(s, action.to) : seat ? s.zones[handZoneId(seat.id)] : fail('NO_ZONE', 'No hand');
      const avail = src.cards.length;
      if (!avail) {
        res.notice = `${zoneLabel(s, src)} is empty`;
        throw new ActionError('EMPTY', res.notice);
      }
      const k = Math.min(action.count, avail);
      let picked: string[];
      if (action.from === 'top') picked = src.cards.slice(0, k);
      else if (action.from === 'bottom') picked = src.cards.slice(avail - k).reverse();
      else {
        const pool = [...src.cards];
        picked = [];
        for (let i = 0; i < k; i++) picked.push(pool.splice(ctx.rng.int(pool.length), 1)[0]);
      }
      if (isOthersOwned(s, src, actor)) {
        // take-cards-without-asking: drawing from another player's zone is a take, logged as one
        const from = doMove(picked, to, { face: action.face, index: to.layout === 'pile' ? 0 : undefined });
        logMove(picked, from, to);
        if (!src.cards.length) res.notice = `${zoneLabel(s, src)} is now empty`;
        break;
      }
      const from = doMove(picked, to, { face: action.face, index: to.layout === 'pile' ? 0 : undefined });
      const where = action.from === 'top' ? 'the top of' : action.from === 'bottom' ? 'the bottom of' : 'random from';
      const desc = publicDesc(s, picked, loc);
      const dest = isOwnHand(s, to, actor) ? '' : ` to ${zoneLabel(s, to)}`;
      const priv = privateDescs(s, picked, loc, (v, names) => (v === actor ? `You drew ${names}` : ''));
      for (const key of Object.keys(priv)) if (!priv[key]) delete priv[key];
      log(s, now, actor, `${who} drew ${desc} from ${where} ${zoneLabel(s, src)}${dest}`, 'action', priv, true);
      void from;
      if (k < action.count) res.notice = `${zoneLabel(s, src)} is empty: drew ${k} of ${action.count}`;
      else if (!src.cards.length) res.notice = `${zoneLabel(s, src)} is now empty`;
      break;
    }
    case 'deal': {
      const src = getZone(s, action.zone);
      const seats = action.seats.map(
        (id) => s.seats.find((x) => x.id === id) ?? fail('NO_SEAT', 'That seat no longer exists'),
      );
      // order seats by table order, rotating so dealing starts at startSeat
      const order = s.seats.filter((x) => seats.includes(x));
      const start = action.startSeat ? order.findIndex((x) => x.id === action.startSeat) : 0;
      const rot = start > 0 ? order.slice(start).concat(order.slice(0, start)) : order;
      const items: { card: string; from: string; to: string }[] = [];
      let dealt = 0;
      outer: for (let round = 0; round < action.count; round++) {
        for (const seat of rot) {
          const card = src.cards.shift();
          if (!card) break outer;
          const hz = s.zones[handZoneId(seat.id)];
          hz.cards.push(card);
          loc.set(card, hz.id);
          const c = s.cards[card];
          clearReveal(c);
          c.faceUp = action.face === 'up';
          touched.add(card);
          items.push({ card, from: src.id, to: hz.id });
          dealt++;
        }
      }
      anims.push({ kind: 'deal', actor, items });
      log(
        s,
        now,
        actor,
        `${who} dealt ${plural(action.count)} to each of ${rot.length} seat${rot.length === 1 ? '' : 's'} from ${zoneLabel(s, src)}`,
        'action',
        undefined,
        true,
      );
      if (dealt < action.count * rot.length) res.notice = `${zoneLabel(s, src)} ran out after ${dealt} cards`;
      break;
    }
    case 'show': {
      const ids = resolveCards(s, action.cards);
      for (const id of ids) {
        if (!canSee(s, actor, s.cards[id], s.zones[loc.get(id)!])) fail('CANNOT_SEE', 'You can only show cards you can see');
      }
      const targets = action.to === 'all' ? ['*'] : [...new Set(action.to.filter((p) => p !== actor))];
      for (const id of ids) {
        const c = s.cards[id];
        c.shownTo = targets.includes('*') ? ['*'] : [...new Set([...c.shownTo.filter((x) => x !== '*'), ...targets])];
        c.shownBy = actor;
      }
      if (targets.includes('*')) {
        log(s, now, actor, `${who} showed ${listNames(s, ids)} to everyone`, 'action', undefined, true);
      } else {
        const names = targets.map((t) => playerName(s, t)).join(', ');
        const priv: Record<string, string> = {};
        for (const t of targets) priv[t] = `${who} showed you ${listNames(s, ids)}`;
        if (actor) priv[actor] = `You showed ${listNames(s, ids)} to ${names}`;
        log(s, now, actor, `${who} showed ${plural(ids.length)} to ${names}`, 'action', priv, true);
      }
      break;
    }
    case 'unshow': {
      const ids = resolveCards(s, action.cards);
      for (const id of ids) {
        const c = s.cards[id];
        const z = s.zones[loc.get(id)!];
        if (c.shownBy !== actor && !isOwnHand(s, z, actor)) fail('NOT_YOURS', 'Only the player who showed it can stop showing');
        c.shownTo = [];
        c.shownBy = null;
      }
      log(s, now, actor, `${who} stopped showing ${plural(ids.length)}`, 'action', undefined, true);
      break;
    }
    case 'peek': {
      let ids: string[];
      if (action.cards) ids = resolveCards(s, action.cards);
      else if (action.zone) ids = getZone(s, action.zone).cards.slice(0, action.count ?? 1);
      else ids = fail('BAD_PEEK', 'Choose cards or a pile to peek at');
      if (!ids.length) fail('EMPTY', 'Nothing to peek at');
      for (const id of ids) {
        const z = s.zones[loc.get(id)!];
        if (isOthersOwned(s, z, actor) && !s.settings.openHands)
          fail('OTHERS_HAND', z.kind === 'hand' ? "You cannot peek into another player's hand" : `You cannot peek into ${zoneLabel(s, z)}`);
        const c = s.cards[id];
        if (actor && !c.peekedBy.includes(actor)) c.peekedBy.push(actor);
      }
      const zones = [...new Set(ids.map((i) => loc.get(i)!))];
      const where = zones.length === 1 ? ` in ${zoneLabel(s, s.zones[zones[0]])}` : '';
      const priv: Record<string, string> = {};
      if (actor) priv[actor] = `You peeked at ${listNames(s, ids)}`;
      log(s, now, actor, `${who} peeked at ${plural(ids.length)}${where}`, 'action', priv, true);
      break;
    }
    case 'unpeek': {
      const ids = action.cards ? resolveCards(s, action.cards) : Object.keys(s.cards);
      for (const id of ids) s.cards[id].peekedBy = s.cards[id].peekedBy.filter((p) => p !== actor);
      break;
    }
    case 'gather': {
      const to = getZone(s, action.to);
      noCards(to);
      const zones =
        action.zones === 'all' ? s.zoneOrder.filter((z) => z !== to.id) : action.zones.filter((z) => z !== to.id);
      // gather-by-deck: with `deck`, only that deck's cards are gathered, turned and un-revealed
      const deck = action.deck ? (s.decks[action.deck] ?? fail('NO_DECK', 'That deck is no longer on the table')) : null;
      const inScope = (id: string) => !deck || s.cards[id].deckId === deck.id;
      const ids: string[] = [];
      for (const zid of zones) {
        const z = getZone(s, zid);
        ids.push(...z.cards.filter(inScope));
      }
      const from = ids.length ? detach(s, ids, loc) : new Map<string, string>();
      for (const id of ids) touched.add(id);
      for (const id of to.cards) if (inScope(id)) touched.add(id);
      to.cards.push(...ids);
      if (deck) for (const id of ids) delete to.pos[id];
      else to.pos = {};
      for (const id of ids) loc.set(id, to.id);
      for (const id of to.cards) {
        if (!inScope(id)) continue;
        s.cards[id].faceUp = false;
        delete s.cards[id].rot; // card-rotation: gathered cards come back upright
      }
      // Gathering ends every show and peek on the table (on the gathered deck only, for a deck gather).
      for (const c of Object.values(s.cards)) if (inScope(c.id)) clearReveal(c);
      if (ids.length) anims.push({ kind: 'move', actor, items: ids.map((card) => ({ card, from: from.get(card)!, to: to.id })) });
      const what = deck ? `${ids.length} ${deck.name} card${ids.length === 1 ? '' : 's'}` : plural(ids.length);
      log(s, now, actor, `${who} gathered ${what} into ${zoneLabel(s, to)}`, 'action', undefined, true);
      break;
    }
    // ----------------------------------------------------------------- request-hand-view
    case 'seeAsk': {
      const target = s.seats.find((x) => x.id === action.seat) ?? fail('NO_SEAT', 'That seat no longer exists');
      if (!target.playerId || target.playerId === actor) fail('BAD_TARGET', 'Choose another player');
      if (s.seeRequests.some((r) => r.from === actor && r.seatId === target.id)) fail('ALREADY_ASKED', `You already asked ${target.name}`);
      s.seeRequests.push({ id: nextId(s, 'r'), from: actor!, seatId: target.id, at: now });
      log(s, now, actor, `${who} asked to see ${target.name}'s hand`, 'action', undefined, true);
      break;
    }
    case 'seeRespond': {
      const req = s.seeRequests.find((r) => r.id === action.requestId) ?? fail('NO_REQUEST', 'That request has expired');
      const seat = s.seats.find((x) => x.id === req.seatId);
      if (!seat || seat.playerId !== actor) fail('NOT_YOURS', 'Only the hand owner can answer');
      s.seeRequests = s.seeRequests.filter((r) => r.id !== req.id);
      const asker = playerName(s, req.from);
      if (!action.approve) {
        log(s, now, actor, `${who} declined ${asker}'s request`, 'action', undefined, true);
        break;
      }
      // allowing = showing every card currently in the hand to the asker, exactly as `show` does
      const ids = [...(s.zones[handZoneId(req.seatId)]?.cards ?? [])];
      for (const id of ids) {
        const c = s.cards[id];
        if (c.shownTo.includes('*')) continue;
        c.shownTo = [...new Set([...c.shownTo, req.from])];
        c.shownBy = actor;
      }
      const priv: Record<string, string> = { [req.from]: `${who} showed you their hand: ${listNames(s, ids)}`, ...(actor ? { [actor]: `You showed your hand to ${asker}` } : {}) };
      log(s, now, actor, ids.length ? `${who} showed ${asker} their hand` : `${who} had no cards to show ${asker}`, 'action', ids.length ? priv : undefined, true);
      break;
    }
    case 'seeCancel': {
      const req = s.seeRequests.find((r) => r.id === action.requestId) ?? fail('NO_REQUEST', 'That request has expired');
      if (req.from !== actor) fail('NOT_YOURS', 'Only the asker can cancel');
      s.seeRequests = s.seeRequests.filter((r) => r.id !== req.id);
      break;
    }
    case 'requestExpire': {
      // an unanswered request lapses: nothing is taken or shown. If it is already gone (answered at the same instant) nothing happens.
      const req = s.seeRequests.find((r) => r.id === action.id);
      if (!req) break;
      const owner = playerName(s, s.seats.find((x) => x.id === req.seatId)?.playerId);
      const asker = playerName(s, req.from);
      s.seeRequests = s.seeRequests.filter((r) => r.id !== req.id);
      log(s, now, null, `${asker}'s request to see ${owner}'s hand expired`, 'action', undefined, true);
      break;
    }
    case 'seeDrop': {
      s.seeRequests = s.seeRequests.filter((r) => r.from !== action.from || r.seatId === action.except);
      break;
    }
    // ----------------------------------------------------------------- zones
    case 'zoneAdd': {
      const z = addZone(s, action);
      const a = areasOf(s, z)[0];
      log(s, now, actor, `${who} added ${z.name}${a ? ` to ${a.name}` : ''}`, 'system');
      break;
    }
    case 'zoneUpdate': {
      const target = getZone(s, action.zone);
      if (target.kind === 'hand' && (action.name || action.layout)) fail('HAND_ZONE', 'Hands cannot be renamed or relaid');
      const oldDice = target.dice;
      // per-player-zones: an edit applies to every copy
      for (const z of copiesOf(s, target)) {
      if (action.name) z.name = action.name;
      if (action.layout === 'counters' && z.cards.length) fail('ZONE_NOT_EMPTY', `Empty ${z.name} before making it a counter zone`);
      if (action.layout === 'text' && z.cards.length) fail('ZONE_NOT_EMPTY', `Empty ${z.name} before making it a text zone`);
      if (action.layout === 'dice') canBeDice(z);
      // keep-spots-on-zone-save: only a real change of kind lays the cards out afresh
      if (action.layout && action.layout !== z.layout) {
        // text-zones: a zone that stops being text forgets its text
        if (action.layout !== 'text') delete z.text;
        z.layout = action.layout;
        z.pos = {};
        diceForKind(z);
      }
      if (action.dice && z.layout === 'dice') setDice(z, action.dice, action.diceFrom);
      if (action.color) z.color = action.color;
      if (action.x !== undefined) z.x = action.x;
      if (action.y !== undefined) z.y = action.y;
      if (action.width !== undefined || action.newRow !== undefined) {
        if (z.kind === 'hand') fail('HAND_ZONE', 'Hands are not arranged on the board');
        if (action.width === null) delete z.width;
        else if (action.width) z.width = action.width;
        if (action.newRow !== undefined) {
          if (action.newRow) z.newRow = true;
          else delete z.newRow;
        }
      }
      if (action.compact !== undefined) {
        if (action.compact) z.compact = true;
        else delete z.compact;
      }
      if (action.overlap !== undefined) {
        if (action.overlap) z.overlap = true;
        else delete z.overlap;
      }
      if (action.drop === null) delete z.drop;
      else if (action.drop) z.drop = action.drop;
      if (action.snap === null) delete z.snap;
      else if (action.snap) z.snap = action.snap;
      if (z.layout !== 'free') {
        delete z.snap;
        delete z.h;
        delete z.lockH;
        delete z.slots;
        delete z.slotSnap;
      }
      if (action.face !== undefined && z.kind === 'hand') fail('HAND_ZONE', 'Hands have no Face on arrival');
      if (action.face === null) delete z.face;
      else if (action.face) z.face = action.face;
      }
      if (action.diceFrom && action.dice && oldDice && target.dice) movePicks(s, slotOf(target), oldDice, target.dice, action.diceFrom);
      prunePicks(s);
      break;
    }
    case 'zoneHeight': {
      // free-zone-height: every copy of a per-player zone shares the height and lock
      const target = getZone(s, action.zone);
      if (target.layout !== 'free') fail('NOT_FREE', 'Only free zones have a height');
      for (const z of copiesOf(s, target)) {
        if (action.h === null) delete z.h;
        else if (action.h !== undefined) z.h = Math.round(action.h * 100) / 100;
        if (action.lockH === true) z.lockH = true;
        else if (action.lockH === false) delete z.lockH;
      }
      const name = target.name;
      if (action.lockH !== undefined) log(s, now, actor, `${who} ${action.lockH ? 'locked' : 'unlocked'} the height of ${name}`, 'system');
      else log(s, now, actor, `${who} resized ${name}`, 'system');
      break;
    }
    case 'zoneSlots': {
      // free-zone-card-positions: every copy of a per-player zone shares its positions
      const target = getZone(s, action.zone);
      if (target.layout !== 'free') fail('NOT_FREE', 'Only free zones have card positions');
      const r4 = (n: number) => Math.round(n * 10000) / 10000;
      for (const z of copiesOf(s, target)) {
        if (action.slots === null) delete z.slots;
        else if (action.slots) z.slots = action.slots.map((p) => ({ x: r4(p.x), y: r4(p.y) }));
        if (action.slotSnap === false) z.slotSnap = false;
        else if (action.slotSnap === true) delete z.slotSnap;
      }
      const name = target.name;
      const n = action.slots?.length ?? 0;
      if (action.slots === null) log(s, now, actor, `${who} cleared the card positions in ${name}`, 'system');
      else if (action.slots) log(s, now, actor, `${who} set ${n} card position${n === 1 ? '' : 's'} in ${name}`, 'system');
      else if (action.slotSnap !== undefined) log(s, now, actor, `${who} turned position snapping ${action.slotSnap ? 'on' : 'off'} in ${name}`, 'system');
      break;
    }
    case 'zoneMove': {
      const picked = getZone(s, action.zone);
      if (picked.kind === 'hand') fail('HAND_ZONE', 'Hands are not arranged on the board');
      if (action.area) {
        const a = s.areas.find((x) => x.id === action.area) ?? fail('NO_AREA', 'That area is gone');
        const slot = action.slot && slotGroup(action.slot) === slotOf(picked) ? action.slot : slotOf(picked);
        const from = a.slots.indexOf(slot);
        if (from < 0) fail('NOT_IN_AREA', `${picked.name} is not in ${a.name}`);
        const to = Math.min(action.index, a.slots.length - 1);
        if (from === to) break;
        a.slots.splice(from, 1);
        a.slots.splice(to, 0, slot);
        log(s, now, actor, `${who} moved ${picked.name} in ${a.name}`, 'system');
        break;
      }
      // slots: shared zones and each per-player group once (as its first copy)
      const slotIds = boardSlots(s.zoneOrder.map((id) => s.zones[id])).map((x) => x.id);
      const z = s.zones[slotIds.find((id) => s.zones[id].id === picked.id || (picked.group && s.zones[id].group === picked.group))!];
      const shared = [...slotIds];
      const from = shared.indexOf(z.id);
      const to = Math.min(action.index, shared.length - 1);
      if (from === to) break;
      shared.splice(from, 1);
      shared.splice(to, 0, z.id);
      // write the slots back into their places (other copies follow their group); hand zones keep theirs
      const isSlot = new Set(slotIds);
      let k = 0;
      s.zoneOrder = s.zoneOrder.map((id) => (isSlot.has(id) ? shared[k++] : id));
      normalizeOrder(s);
      log(s, now, actor, `${who} moved ${z.name}`, 'system');
      break;
    }
    case 'zoneSetPerPlayer': {
      const z = getZone(s, action.zone);
      if (z.kind === 'hand') fail('HAND_ZONE', 'Hands are always one per player');
      const isPer = z.kind === 'player';
      if (action.perPlayer === isPer) break;
      if (action.perPlayer) {
        // switch-per-player: the zone's id becomes the group's, so every area slot naming it shows the viewed copy
        if (!s.seats.length) fail('NO_SEATS', 'Per-player zones need at least one seat');
        if (action.copies && action.copies !== 'viewed' && action.copies !== 'all' && !s.seats.some((x) => x.id === action.copies))
          fail('NO_SEAT', 'That seat no longer exists');
        const group = z.id;
        const mine = seatOfPlayer(s, actor)?.id ?? s.seats[0].id;
        const copies: Zone[] = s.seats.map((seat) => ({ ...structuredClone(z), id: perPlayerZoneId(group, seat.id), kind: 'player' as const, seatId: seat.id, group, cards: [], pos: {} }));
        const home = copies.find((c) => c.seatId === mine)!;
        // text-zones: the actor's copy keeps the text; the others start empty
        for (const c of copies) if (c !== home) {
          delete c.text;
          clearDice(c); // dice-zones: only the actor's copy keeps what the dice read
        }
        home.cards = z.cards;
        home.pos = z.pos;
        delete s.zones[z.id];
        for (const c of copies) s.zones[c.id] = c;
        const at = s.zoneOrder.indexOf(z.id);
        s.zoneOrder.splice(at, 1, ...copies.map((c) => c.id));
        for (const d of Object.values(s.decks)) if (d.homeZoneId === z.id) d.homeZoneId = home.id;
        for (const c of s.counters) if (c.zone === z.id) c.zone = home.id;
        const a = action.area ? s.areas.find((x) => x.id === action.area) : undefined;
        if (a) {
          const slot = slotFor(copies[0], action.copies);
          if (slot !== group) a.slots = a.slots.map((sl) => (sl === group ? slot : sl));
          if (action.as === 'zones') showAs(a, slot, 'zones');
        }
        log(s, now, actor, `${who} made ${z.name} one per player`, 'system');
      } else {
        // every copy's cards gathered into one shared zone under the group's id, player by player in seat order
        const group = z.group!;
        const all = copiesOf(s, z);
        const seatIdx = new Map(s.seats.map((x, i) => [x.id, i]));
        all.sort((x, y) => (seatIdx.get(x.seatId!) ?? 99) - (seatIdx.get(y.seatId!) ?? 99));
        const first = all[0];
        const shared: Zone = { ...structuredClone(first), id: group, kind: 'shared', seatId: null, cards: [], pos: {} };
        delete shared.group;
        // text-zones: the shared zone takes the actor's copy's text
        const own = all.find((c) => c.seatId === seatOfPlayer(s, actor)?.id) ?? first;
        if (own.text) shared.text = own.text;
        else delete shared.text;
        clearDice(shared);
        if (own.diceValues) shared.diceValues = own.diceValues;
        if (own.lastRoll) shared.lastRoll = own.lastRoll;
        for (const c of all) {
          shared.cards.push(...c.cards);
          Object.assign(shared.pos, c.pos);
        }
        const ids = new Set(all.map((c) => c.id));
        const at = s.zoneOrder.findIndex((x) => ids.has(x));
        for (const c of all) delete s.zones[c.id];
        s.zones[group] = shared;
        s.zoneOrder = s.zoneOrder.filter((x) => !ids.has(x));
        s.zoneOrder.splice(at < 0 ? s.zoneOrder.length : at, 0, group);
        for (const d of Object.values(s.decks)) if (ids.has(d.homeZoneId)) d.homeZoneId = group;
        for (const c of s.counters) if (c.zone && ids.has(c.zone)) c.zone = group;
        // slots of every copy or of one copy become the shared zone (once per area)
        for (const a of s.areas) {
          const out: string[] = [];
          for (const sl of a.slots) {
            const v = slotGroup(sl) === group ? group : sl;
            if (!out.includes(v)) out.push(v);
          }
          if (a.asZones) a.asZones = a.asZones.filter((x) => slotGroup(x) !== group);
          a.slots = out;
        }
        tidyAsZones(s);
        s.views = s.views.filter((v) => s.zones[v.zone]);
        log(s, now, actor, `${who} made ${z.name} shared`, 'system');
      }
      break;
    }
    case 'zoneRemove': {
      const z = getZone(s, action.zone);
      if (z.kind === 'hand') fail('HAND_ZONE', 'Hands are removed with their seat');
      // per-player-zones: removing the zone removes every copy
      const all = copiesOf(s, z);
      const ids = all.flatMap((c) => c.cards);
      const homes = Object.values(s.decks).filter((d) => all.some((c) => c.id === d.homeZoneId));
      if (ids.length || homes.length) {
        if (!action.moveTo) fail('ZONE_NOT_EMPTY', `${z.name} still has ${plural(ids.length)}: choose where to move them`);
        const dest = getZone(s, action.moveTo!);
        if (all.some((c) => c.id === dest.id)) fail('BAD_TARGET', 'Choose a different zone');
        if (ids.length) doMove(ids, dest, {});
        for (const d of homes) d.homeZoneId = dest.id;
      }
      for (const c of all) delete s.zones[c.id];
      s.zoneOrder = s.zoneOrder.filter((x) => s.zones[x]);
      if (z.layout === 'counters') s.counters = s.counters.filter((c) => c.zone !== z.id);
      pruneAreaRefs(s);
      prunePicks(s);
      log(s, now, actor, `${who} removed ${z.name}`, 'system');
      break;
    }
    // ----------------------------------------------------------------- areas
    case 'areaAdd': {
      const a: Area = { id: nextId(s, 'a'), name: action.name, slots: [] };
      s.areas.push(a);
      log(s, now, actor, `${who} added the area ${a.name}`, 'system');
      break;
    }
    case 'areaUpdate': {
      const a = getArea(s, action.area);
      const old = a.name;
      a.name = action.name;
      log(s, now, actor, `${who} renamed ${old} to ${a.name}`, 'system');
      break;
    }
    case 'areaRemove': {
      const a = getArea(s, action.area);
      if (s.areas.length === 1) fail('LAST_AREA', 'A table needs at least one area');
      s.areas = s.areas.filter((x) => x !== a);
      // zones only shown in the removed area move to the first area, so nothing is lost
      for (const slot of a.slots)
        if (!s.areas.some((x) => x.slots.some((sl) => slotGroup(sl) === slotGroup(slot)))) {
          s.areas[0].slots.push(slot);
          if (a.asZones?.includes(slot)) showAs(s.areas[0], slot, 'zones');
        }
      delete s.areaLocks[a.id];
      log(s, now, actor, `${who} removed the area ${a.name}`, 'system');
      break;
    }
    case 'areaMove': {
      const a = getArea(s, action.area);
      const from = s.areas.indexOf(a);
      const to = Math.min(action.index, s.areas.length - 1);
      if (from === to) break;
      s.areas.splice(from, 1);
      s.areas.splice(to, 0, a);
      log(s, now, actor, `${who} moved the area ${a.name}`, 'system');
      break;
    }
    case 'zonesMove': {
      const a = getArea(s, action.area);
      const want = new Set(action.slots);
      const picks = a.slots.filter((x) => want.has(x));
      if (!picks.length) fail('NOT_IN_AREA', `Those zones are not in ${a.name}`);
      const rest = a.slots.filter((x) => !want.has(x));
      const nameOf = (slot: string) => {
        const g = slotGroup(slot);
        return (s.zones[g] ?? Object.values(s.zones).find((z) => z.group === g))?.name ?? 'a zone';
      };
      const what = picks.length === 1 ? nameOf(picks[0]) : `${picks.length} zones`;
      const to = action.to;
      if ('area' in to) {
        const d = getArea(s, to.area);
        if (d.id === a.id) break;
        for (const x of picks)
          if (!d.slots.some((y) => slotGroup(y) === slotGroup(x))) {
            d.slots.push(x);
            // per-area-zone-views: a zone drawn as zones here is drawn as zones there
            if (a.asZones?.includes(x)) showAs(d, x, 'zones');
          }
        a.slots = rest;
        tidyAsZones(s);
        log(s, now, actor, `${who} moved ${what} to ${d.name}`, 'system');
        break;
      }
      const next = groupOrder(a.slots, action.slots, to);
      if (next.every((x, i) => x === a.slots[i])) break;
      a.slots = next;
      log(s, now, actor, `${who} moved ${what} in ${a.name}`, 'system');
      break;
    }
    case 'zonesDuplicate': {
      const a = getArea(s, action.area);
      const picks = a.slots.filter((x) => action.slots.includes(x));
      if (!picks.length) fail('NOT_IN_AREA', `Those zones are not in ${a.name}`);
      const names: string[] = [];
      for (const slot of picks) {
        const src = slotZone(s, slot);
        if (!src || src.kind === 'hand') continue;
        const per = src.kind === 'player' && !!src.group;
        const parsed = parseSlot(slot, s.zones);
        const copies = parsed.kind === 'all' ? 'all' : parsed.kind === 'seat' ? parsed.seatId : 'viewed';
        const after = per ? copiesOf(s, src).at(-1)!.id : src.id;
        const z = addZone(
          s,
          {
            name: copyName(s, src.name),
            layout: src.layout,
            color: src.color,
            width: src.width,
            newRow: src.newRow,
            compact: src.compact,
            overlap: src.overlap,
            drop: src.drop,
            snap: src.snap,
            face: src.face,
            h: src.h,
            lockH: src.lockH,
            slots: src.slots,
            slotSnap: src.slotSnap,
            text: src.text,
            dice: src.dice,
            perPlayer: per,
            area: a.id,
            copies,
            as: a.asZones?.includes(slot) ? 'zones' : undefined,
          },
          { after },
        );
        // the copy's slot goes right after the original's in this area
        const mine = a.slots.find((x) => slotGroup(x) === slotOf(z))!;
        a.slots = a.slots.filter((x) => x !== mine);
        a.slots.splice(a.slots.indexOf(slot) + 1, 0, mine);
        if (per) normalizeOrder(s);
        names.push(src.name);
      }
      if (!names.length) break;
      log(s, now, actor, `${who} duplicated ${names.length === 1 ? names[0] : `${names.length} zones`}`, 'system');
      break;
    }
    case 'zonesAdd': {
      const a = getArea(s, action.area);
      for (const d of action.zones) {
        const taken = Object.values(s.zones).some((z) => z.name === d.name);
        // zone-library-groups: a name the table already has gets the next free number ("P1 2")
        addZone(s, { ...d, name: taken ? copyName(s, d.name, false) : d.name, area: a.id, copies: 'viewed' }, 'end');
      }
      const n = action.zones.length;
      log(s, now, actor, `${who} added ${action.name}: ${n === 1 ? '1 zone' : `${n} zones`}`, 'system');
      break;
    }
    case 'zonesEdit': {
      const a = getArea(s, action.area);
      const picks = a.slots.filter((x) => action.slots.includes(x));
      const zones = picks.map((x) => slotZone(s, x)).filter((z): z is Zone => !!z);
      if (!zones.length) fail('NOT_IN_AREA', `Those zones are not in ${a.name}`);
      if (zones.some((z) => z.kind === 'hand')) fail('HAND_ZONE', 'Hands are edited one at a time');
      const kind = action.kind;
      if (kind === 'dice') for (const z of zones) for (const c of copiesOf(s, z)) canBeDice(c);
      if (kind && !holdsCards(kind)) {
        const full = zones.filter((z) => copiesOf(s, z).some((c) => c.cards.length));
        if (full.length) fail('ZONE_NOT_EMPTY', `Empty ${full.map((z) => z.name).join(', ')} first`);
      }
      const set = action.set ?? {};
      zones.forEach((target, i) => {
        for (const z of copiesOf(s, target)) {
          if (action.nameAs) z.name = `${action.nameAs} ${i + 1}`;
          if (kind && kind !== z.layout) {
            if (kind !== 'text') delete z.text;
            z.layout = kind;
            z.pos = {};
            diceForKind(z);
          }
          if (set.color) z.color = set.color;
          if (set.width === null) delete z.width;
          else if (set.width) z.width = set.width;
          const flag = (k: 'newRow' | 'compact' | 'overlap', v: boolean | undefined) => {
            if (v === true) z[k] = true;
            else if (v === false) delete z[k];
          };
          flag('newRow', set.newRow);
          flag('compact', set.compact);
          flag('overlap', set.overlap);
          if (set.drop === null) delete z.drop;
          else if (set.drop) z.drop = set.drop;
          if (set.face === null) delete z.face;
          else if (set.face && holdsCards(z.layout)) z.face = set.face;
          if (z.layout === 'free') {
            if (set.snap === null) delete z.snap;
            else if (set.snap) z.snap = set.snap;
            if (set.lockH === true) {
              z.h = Math.round((action.heights?.[target.id] ?? z.h ?? 1) * 100) / 100;
              z.lockH = true;
            } else if (set.lockH === false) delete z.lockH;
            if (set.slotSnap === false) z.slotSnap = false;
            else if (set.slotSnap === true) delete z.slotSnap;
          } else {
            delete z.snap;
            delete z.h;
            delete z.lockH;
            delete z.slots;
            delete z.slotSnap;
          }
        }
      });
      if (kind === 'counters') for (const z of zones) s.counters = s.counters.filter((c) => c.zone !== z.id);
      prunePicks(s);
      log(s, now, actor, `${who} edited ${zones.length} zones`, 'system');
      break;
    }
    case 'zonesRemoveEmpty': {
      const a = getArea(s, action.area);
      const inArea = new Set(a.slots.map(slotGroup));
      const removed: string[] = [];
      for (const zid of action.zones) {
        if (!inArea.has(zid)) continue;
        const z = slotZone(s, zid);
        if (!z || z.kind === 'hand' || !holdsCards(z.layout)) continue;
        const all = copiesOf(s, z);
        if (all.some((c) => c.cards.length)) continue;
        if (Object.values(s.decks).some((d) => all.some((c) => c.id === d.homeZoneId))) continue;
        for (const c of all) delete s.zones[c.id];
        removed.push(z.name);
      }
      if (!removed.length) break;
      s.zoneOrder = s.zoneOrder.filter((x) => s.zones[x]);
      pruneAreaRefs(s);
      log(s, now, actor, `${who} removed ${removed.length === 1 ? removed[0] : `${removed.length} empty zones`} from ${a.name}`, 'system');
      break;
    }
    case 'areaEdit': {
      const a = getArea(s, action.area);
      const holder = s.areaLocks[a.id];
      if (action.on) {
        if (holder === actor) break;
        if (holder) fail('AREA_LOCKED', `${playerName(s, holder)} is editing ${a.name}`);
        s.areaLocks[a.id] = actor!;
        log(s, now, actor, `${who} is editing ${a.name}`, 'system');
      } else {
        if (holder !== actor) break;
        delete s.areaLocks[a.id];
        log(s, now, actor, `${who} finished editing ${a.name}`, 'system');
      }
      break;
    }
    case 'slotAdd': {
      const a = getArea(s, action.area);
      const z = getZone(s, action.zone);
      if (z.kind === 'hand') fail('HAND_ZONE', 'Hands are not arranged on the board');
      if (action.copies && action.copies !== 'viewed' && action.copies !== 'all' && !s.seats.some((x) => x.id === action.copies)) fail('NO_SEAT', 'That seat no longer exists');
      const slot = slotFor(z, action.copies);
      if (a.slots.includes(slot)) fail('IN_AREA', `${z.name} is already in ${a.name}`);
      a.slots.push(slot);
      if (action.as === 'zones' && z.kind === 'player') showAs(a, slot, 'zones');
      const how = slot.endsWith(':*') ? "every player's " : slot.includes(':') ? `${playerName(s, s.seats.find((x) => x.id === slot.split(':')[1])?.playerId)}'s ` : '';
      log(s, now, actor, `${who} added ${how}${z.name} to ${a.name}`, 'system');
      break;
    }
    case 'slotRemove': {
      const a = getArea(s, action.area);
      const z = getZone(s, action.zone);
      const slot = action.slot && slotGroup(action.slot) === slotOf(z) ? action.slot : slotOf(z);
      if (!a.slots.includes(slot)) break;
      const g = slotGroup(slot);
      const elsewhere = s.areas.some((x) => x.slots.some((sl) => slotGroup(sl) === g && (x !== a || sl !== slot)));
      if (!elsewhere) fail('LAST_AREA', `${z.name} is only in ${a.name}: remove the zone instead`);
      a.slots = a.slots.filter((x) => x !== slot);
      tidyAsZones(s);
      log(s, now, actor, `${who} removed ${z.name} from ${a.name}`, 'system');
      break;
    }
    case 'slotShow': {
      const a = getArea(s, action.area);
      if (!a.slots.includes(action.slot)) fail('NOT_IN_AREA', `That zone is not in ${a.name}`);
      const g = slotGroup(action.slot);
      const z = s.zones[g] ?? Object.values(s.zones).find((x) => x.group === g);
      if (!z || z.kind !== 'player') fail('NOT_PER_PLAYER', 'Only per-player zones can be shown by player or as zones');
      const was = !!a.asZones?.includes(action.slot);
      if (was === (action.as === 'zones')) break;
      showAs(a, action.slot, action.as);
      log(s, now, actor, `${who} shows ${z!.name} ${action.as === 'zones' ? 'as zones' : 'by player'} in ${a.name}`, 'system');
      break;
    }
    // ----------------------------------------------------------------- Show
    case 'view': {
      const z = getZone(s, action.zone);
      if (z.layout === 'counters') fail('NOTHING_HIDDEN', 'There is nothing hidden there');
      if (zoneOwner(s, z) === actor && z.kind === 'hand') fail('OWN_HAND', 'That is your own hand');
      if (s.views.some((v) => v.player === actor && v.zone === z.id)) break;
      s.views.push({ player: actor!, zone: z.id, at: now });
      log(s, now, actor, `${who} is viewing ${zoneLabel(s, z)}`, 'action');
      break;
    }
    case 'unview': {
      const mine = s.views.filter((v) => v.player === actor && (!action.zone || v.zone === action.zone));
      if (!mine.length) break;
      s.views = s.views.filter((v) => !mine.includes(v));
      for (const v of mine) if (s.zones[v.zone]) log(s, now, actor, `${who} stopped viewing ${zoneLabel(s, s.zones[v.zone])}`, 'action');
      break;
    }
    // ------------------------------------------------------- counters/notes
    case 'counterAdd': {
      const c: Counter = { id: nextId(s, 'c'), label: action.label, value: action.value ?? 0 };
      if (action.zone) {
        const z = getZone(s, action.zone);
        if (z.layout !== 'counters') fail('NOT_COUNTER_ZONE', `${z.name} is not a counter zone`);
        c.zone = z.id;
      }
      s.counters.push(c);
      log(s, now, actor, `${who} added counter ${c.label}: ${c.value}`, 'action');
      break;
    }
    case 'counterChange':
    case 'counterSet': {
      const c = s.counters.find((x) => x.id === action.counter) ?? fail('NO_COUNTER', 'That counter is gone');
      if (action.type === 'counterChange') c.value += action.delta;
      else {
        c.value = action.value;
        if (action.label) c.label = action.label;
      }
      log(s, now, actor, `${who} set ${c.label} to ${c.value}`, 'action');
      break;
    }
    case 'counterRemove': {
      const c = s.counters.find((x) => x.id === action.counter) ?? fail('NO_COUNTER', 'That counter is gone');
      s.counters = s.counters.filter((x) => x !== c);
      log(s, now, actor, `${who} removed counter ${c.label}`, 'action');
      break;
    }
    case 'setNotes':
      s.notes = action.notes;
      break;
    case 'zoneText': {
      // text-zones: any seated player, any text zone, whatever the turn rule
      const z = getZone(s, action.zone);
      if (z.layout !== 'text') fail('NOT_TEXT_ZONE', `${z.name} is not a text zone`);
      const text = action.text.trim().slice(0, ZONE_TEXT_MAX);
      if ((z.text ?? '') === text) break;
      if (text) z.text = text;
      else delete z.text;
      const name = zoneLabel(s, z);
      const short = text.replace(/\s+/g, ' ');
      log(s, now, actor, text ? `${who} changed ${name}: ${short.length > 80 ? `${short.slice(0, 79)}…` : short}` : `${who} cleared ${name}`);
      break;
    }
    // ----------------------------------------------------------------- dice
    case 'dicePick': {
      const z = getZone(s, action.zone);
      if (z.layout !== 'dice' || !z.dice) fail('NOT_DICE_ZONE', `${z.name} is not a dice zone`);
      const key = slotOf(z);
      const all = (s.dicePicks ??= {});
      if (action.dice) (all[key] ??= {})[actor!] = onlyDice(z.dice!, action.dice);
      else if (all[key]) {
        delete all[key][actor!];
        if (!Object.keys(all[key]).length) delete all[key];
      }
      break;
    }
    case 'diceRoll': {
      let z = getZone(s, action.zone);
      const mine = seatOfPlayer(s, actor)?.id;
      const forSeat = s.seats.find((x) => x.id === (action.as ?? mine) && x.playerId) ?? fail('NO_SEAT', 'Choose a seated player');
      // a one-per-player zone rolls on the copy of the player it is for
      if (z.kind === 'player' && z.seatId !== forSeat.id) {
        if (!action.as) fail('OTHERS_DICE', `Those are ${zoneLabel(s, z)}`);
        z = getZone(s, perPlayerZoneId(z.group!, forSeat.id));
      }
      if (z.layout !== 'dice' || !z.dice) fail('NOT_DICE_ZONE', `${z.name} is not a dice zone`);
      const set = z.dice!;
      if (action.dice && onlyDice(set, action.dice).length !== new Set(action.dice).size) fail('DICE_CHANGED', 'The dice have changed; try again');
      const dice = diceToRoll(set, action.dice ?? effectivePicks(set, s.dicePicks?.[slotOf(z)]?.[forSeat.playerId!]));
      const values = dice.map((d) => ctx.rng.int(entryOf(set, d)!.sides) + 1);
      const roll: DiceRoll = { seq: s.logSeq + 1, by: actor!, byName: who, ...(forSeat.id !== mine ? { forName: forSeat.name } : {}), dice, values, text: rollText(set, dice, values) };
      z.diceValues = { ...z.diceValues, ...Object.fromEntries(dice.map((d, i) => [d, values[i]])) };
      z.lastRoll = roll;
      log(s, now, actor, rollLine(roll));
      anims.push({ kind: 'roll', actor, zone: z.id, dice });
      break;
    }
    // ----------------------------------------------------------------- turns
    case 'setMode': {
      if (s.mode === action.mode && !action.active) break;
      s.mode = action.mode;
      if (action.mode === 'turn') {
        const hostSeat = seatOfPlayer(s, s.hostId);
        const chosen = action.active ? s.seats.find((x) => x.id === action.active && x.playerId) : undefined;
        if (action.active && !chosen) fail('NO_SEAT', 'Choose an occupied seat');
        s.turn.active = chosen?.id ?? hostSeat?.id ?? s.seats.find((x) => x.playerId)?.id ?? null;
        log(s, now, actor, `${who} switched to turn-based play: ${activePlayerName(s)}'s turn`, 'turn');
      } else {
        s.turn.active = null;
        log(s, now, actor, `${who} switched to real-time play`, 'turn');
      }
      break;
    }
    case 'endTurn':
    case 'autoPass': {
      if (s.mode !== 'turn') break;
      s.turn.active = nextSeat(s, s.turn.active);
      log(s, now, actor, `${activePlayerName(s)}'s turn`, 'turn');
      break;
    }
    case 'markerSpot': {
      // marker-placement: where markers sit on every card of this deck, for everyone
      const d = s.decks[action.deck] ?? fail('NO_DECK', 'That deck is not on the table');
      if (action.spot) {
        const c = (v: number) => Math.round(Math.min(1, Math.max(0, v)) * 1000) / 1000;
        d.markerSpot = { x: c(action.spot.x), y: c(action.spot.y) };
        log(s, now, actor, `${who} moved the ${d.name} markers`);
      } else {
        if (!d.markerSpot) break;
        delete d.markerSpot;
        log(s, now, actor, `${who} reset the ${d.name} markers`);
      }
      break;
    }
    case 'reverse':
      s.turn.direction = s.turn.direction === 1 ? -1 : 1;
      log(s, now, actor, `${who} reversed the turn direction`, 'turn');
      break;
    case 'skip':
      if (s.mode !== 'turn') fail('NOT_TURN_MODE', 'The table is in real-time mode');
      s.turn.active = nextSeat(s, s.turn.active, 2);
      log(s, now, actor, `${who} skipped a seat: ${activePlayerName(s)}'s turn`, 'turn');
      break;
    case 'setActive': {
      if (s.mode !== 'turn') fail('NOT_TURN_MODE', 'The table is in real-time mode');
      const seat = s.seats.find((x) => x.id === action.seat && x.playerId) ?? fail('NO_SEAT', 'Choose an occupied seat');
      s.turn.active = seat.id;
      log(s, now, actor, `${who} gave the turn to ${seat.name}`, 'turn');
      break;
    }
    case 'undo':
      fail('NO_UNDO', 'Nothing to undo'); // handled by TableEngine
      break;
    case 'rewind':
      fail('NO_HISTORY', 'Nothing to go back to'); // log-rewind: handled by TableEngine
      break;
    // ---------------------------------------------------------- host/seats
    case 'setHost':
    case 'autoHost': {
      const target = seatOfPlayer(s, action.playerId);
      if (!target) fail('NOT_SEATED', 'Only a seated player can be host');
      if (action.type === 'setHost') {
        if (action.playerId === actor) break;
        if (!ctx.connected.has(action.playerId)) fail('NOT_CONNECTED', `${target!.name} is not connected`);
      }
      s.hostId = action.playerId;
      log(
        s,
        now,
        actor,
        action.type === 'setHost' ? `${who} made ${target!.name} the host` : `${target!.name} is now the host`,
        'system',
      );
      break;
    }
    case 'settings': {
      const st = s.settings;
      if (action.seatLimit !== undefined && action.seatLimit !== st.seatLimit) applySeatLimit(s, action.seatLimit);
      if (action.name) st.name = action.name;
      if (action.visibility) st.visibility = action.visibility;
      if (action.spectatorsAllowed !== undefined) st.spectatorsAllowed = action.spectatorsAllowed;
      if (action.openHands !== undefined) {
        // open-hands-show: with open hands off nobody keeps a look at hands and zones that are not theirs
        if (st.openHands && !action.openHands) {
          for (const z of Object.values(s.zones)) {
            const owner = zoneOwner(s, z);
            if (!owner) continue;
            for (const id of z.cards) s.cards[id].peekedBy = s.cards[id].peekedBy.filter((p) => p === owner);
          }
        }
        st.openHands = action.openHands;
      }
      if (action.playersMaySwitchMode !== undefined) st.playersMaySwitchMode = action.playersMaySwitchMode;
      if (action.idleDays !== undefined) st.idleDays = action.idleDays;
      if (action.handView) st.handView = action.handView;
      if (action.drawCount !== undefined) {
        if (action.drawCount === 1) delete st.drawCount;
        else st.drawCount = action.drawCount;
      }
      // out-of-turn-play: the turn rule (relaxed is stored as missing)
      const ruleWas = st.turnRule ?? 'relaxed';
      if (action.turnRule && action.turnRule !== ruleWas) {
        if (action.turnRule === 'strict') st.turnRule = 'strict';
        else delete st.turnRule;
        log(s, now, actor, `${who} made turns ${action.turnRule}`, 'system');
        if (action.locked === undefined && Object.keys(action).filter((k) => k !== 'type' && k !== 'turnRule').length === 0) break;
      }
      if (action.locked !== undefined && action.locked !== st.locked) {
        st.locked = action.locked;
        log(s, now, actor, `${who} ${st.locked ? 'locked' : 'unlocked'} the table`, 'system');
      } else log(s, now, actor, `${who} changed the table settings`, 'system');
      break;
    }
    case 'passwordChanged':
      s.settings.hasPassword = action.hasPassword;
      log(s, now, actor, action.hasPassword ? 'The table now has a password' : 'The table password was removed', 'system');
      break;
    case 'moveSeat': {
      const i = s.seats.findIndex((x) => x.id === action.seat);
      if (i < 0) fail('NO_SEAT', 'That seat no longer exists');
      const [seat] = s.seats.splice(i, 1);
      s.seats.splice(Math.min(action.toIndex, s.seats.length), 0, seat);
      log(s, now, actor, `${who} moved ${seat.name || 'an empty seat'} to seat ${Math.min(action.toIndex, s.seats.length - 1) + 1}`, 'system');
      break;
    }
    case 'resolveVacated': {
      const v = s.vacated.find((x) => x.seatId === action.seat) ?? fail('NO_SEAT', 'Nothing to resolve for that seat');
      s.vacated = s.vacated.filter((x) => x !== v);
      const seat = s.seats.find((x) => x.id === v.seatId);
      if (!seat || action.returnTo === 'keep') {
        log(s, now, actor, `${who} kept ${v.playerName}'s hand at the empty seat`, 'system');
        break;
      }
      clearSeatTo(seat, getZone(s, action.returnTo), v.playerName);
      break;
    }
    case 'clearSeat': {
      // empty-seat-cleanup: everything an empty seat still holds goes to one pile
      const seat = s.seats.find((x) => x.id === action.seat) ?? fail('NO_SEAT', 'No such seat');
      if (seat.playerId) fail('SEAT_TAKEN', 'Someone is sitting there');
      const v = s.vacated.find((x) => x.seatId === seat.id);
      s.vacated = s.vacated.filter((x) => x !== v);
      clearSeatTo(seat, getZone(s, action.to), v?.playerName ?? (seat.name || `seat ${s.seats.indexOf(seat) + 1}`));
      break;
    }
    case 'reset': {
      for (const c of Object.values(s.cards)) {
        clearReveal(c);
        c.faceUp = false;
        touched.add(c.id);
      }
      for (const z of Object.values(s.zones)) {
        z.cards = [];
        z.pos = {};
        clearDice(z);
      }
      for (const d of Object.values(s.decks)) {
        if (!s.zones[d.homeZoneId]) d.homeZoneId = addZone(s, { name: d.name, layout: 'pile', x: 0.1, y: 0.1 }, 'pileRow').id;
        const ids = Object.values(s.cards)
          .filter((c) => c.deckId === d.id)
          .sort((a, b) => cardOrder(d, a) - cardOrder(d, b))
          .map((c) => c.id);
        s.zones[d.homeZoneId].cards.push(...ids);
      }
      for (const c of s.counters) c.value = 0;
      s.seeRequests = [];
      if (s.mode === 'turn') s.turn.active = seatOfPlayer(s, s.hostId)?.id ?? null;
      log(s, now, actor, `${who} reset the table`, 'system');
      break;
    }
    case 'applySetup': {
      // table-setups: zones, cards and counters are replaced; seats, players, chat, log and settings stay
      const { plan, setup } = action;
      // collapsible-hands: the one table setting a setup sets
      s.settings.handView = plan.handView ?? 'open';
      // draw-count: and its default draw count (1 when the setup has none)
      if (plan.drawCount && plan.drawCount > 1) s.settings.drawCount = plan.drawCount;
      else delete s.settings.drawCount;
      if (plan.turnRule === 'strict') s.settings.turnRule = 'strict';
      else delete s.settings.turnRule;
      const seated = s.seats.filter((x) => x.playerId);
      const hostAt = Math.max(0, seated.findIndex((x) => x.playerId === s.hostId));
      const dealOrder = seated.slice(hostAt).concat(seated.slice(0, hostAt));
      for (const id of Object.keys(s.cards)) touched.add(id);
      for (const z of Object.values(s.zones)) {
        if (z.kind !== 'hand') delete s.zones[z.id];
        else {
          z.cards = [];
          z.pos = {};
        }
      }
      s.zoneOrder = s.zoneOrder.filter((id) => s.zones[id]);
      s.cards = {};
      s.decks = {};
      s.counters = [];
      delete s.dicePicks;
      s.seeRequests = [];
      s.views = [];
      s.areaLocks = {};
      s.areas = [{ id: nextId(s, 'a'), name: plan.areas?.[0]?.name ?? 'Main', slots: [] }];
      const zoneOf: Record<string, string> = {};
      for (const pz of plan.zones) {
        const z = addZone(s, { name: pz.name, layout: pz.layout, ...(pz.color ? { color: pz.color } : {}), ...(pz.width ? { width: pz.width } : {}), ...(pz.newRow ? { newRow: true } : {}), ...(pz.compact ? { compact: true } : {}), ...(pz.overlap ? { overlap: true } : {}), ...(pz.drop ? { drop: pz.drop } : {}), ...(pz.snap ? { snap: pz.snap } : {}), ...(pz.face ? { face: pz.face } : {}), ...(pz.h ? { h: pz.h } : {}), ...(pz.lockH ? { lockH: true } : {}), ...(pz.slots?.length ? { slots: pz.slots } : {}), ...(pz.slotSnap === false ? { slotSnap: false as const } : {}), ...(pz.dice ? { dice: pz.dice } : {}), ...(pz.perPlayer ? { perPlayer: true } : {}) });
        if (pz.text && pz.layout === 'text') for (const c of copiesOf(s, z)) c.text = pz.text;
        zoneOf[pz.key] = z.group ?? z.id;
      }
      // setup-private-cards: the per-player pile players' private cards go to (pulled in after the setup)
      const priv = plan.zones.find((pz) => pz.private && pz.perPlayer);
      if (priv) {
        s.settings.privateGroup = zoneOf[priv.key];
        s.settings.privatePull = true;
      } else {
        delete s.settings.privateGroup;
        delete s.settings.privatePull;
      }
      const target = (t: PlanTarget): Zone => {
        if ('zone' in t && 'seat' in t) {
          const seat = dealOrder[t.seat] ?? fail('SEATS_CHANGED', 'The players changed; apply the setup again');
          return s.zones[perPlayerZoneId(zoneOf[t.zone], seat.id)] ?? fail('BAD_SETUP', 'The setup refers to a missing zone');
        }
        if ('zone' in t) return s.zones[zoneOf[t.zone]] ?? fail('BAD_SETUP', 'The setup refers to a missing zone');
        const seat = dealOrder[t.hand] ?? fail('SEATS_CHANGED', 'The players changed; apply the setup again');
        return s.zones[handZoneId(seat.id)];
      };
      const place = (id: string, t: PlanTarget, faceUp: boolean) => {
        target(t).cards.push(id);
        s.cards[id].faceUp = faceUp;
      };
      const pools: Record<string, string[]> = {};
      const deckOf: Record<string, TableDeck> = {};
      for (const { slot, deck } of action.decks) {
        const home = s.zones[zoneOf[plan.homes[slot]]] ?? fail('BAD_SETUP', 'A deck has no home zone');
        const td: TableDeck = { ...deck, homeZoneId: home.id };
        s.decks[td.id] = td;
        deckOf[slot] = td;
        const ids = createInstances(s, td);
        if (!plan.fixed) {
          for (let i = ids.length - 1; i > 0; i--) {
            const j = ctx.rng.int(i + 1);
            [ids[i], ids[j]] = [ids[j], ids[i]];
          }
        }
        pools[slot] = ids;
      }
      if (plan.fixed) {
        for (const f of plan.fixed) {
          const td = deckOf[f.slot] ?? fail('BAD_SETUP', 'The fixed deal uses a missing deck');
          const id = `${td.id}:${f.defId}:${f.copyNo}`;
          const pool = pools[f.slot];
          const i = pool.indexOf(id);
          if (i < 0) fail('FIXED_DECK', 'The fixed deal needs cards this deck does not have');
          pool.splice(i, 1);
          place(id, f.to, f.faceUp);
        }
      } else {
        for (const d of plan.deals) {
          const pool = pools[d.slot] ?? fail('BAD_SETUP', 'A deal uses a missing deck');
          for (const id of pool.splice(0, d.count)) place(id, d.to, d.faceUp);
        }
      }
      for (const [slot, pool] of Object.entries(pools)) s.zones[deckOf[slot].homeZoneId].cards.push(...pool);
      // setup-free-zone-spots: free-zone cards take the recorded spots in order; the rest fan out from the last spot
      for (const pz of plan.zones) {
        if (pz.layout !== 'free') continue;
        const g = zoneOf[pz.key];
        const first = s.zones[g] ?? Object.values(s.zones).find((x) => x.group === g);
        if (!first) continue;
        // free-zone-card-positions: card positions come first, then any saved spots
        const spots = pz.slots?.length ? [...pz.slots, ...(pz.spots ?? []).slice(pz.slots.length)] : (pz.spots ?? []);
        for (const zc of copiesOf(s, first)) {
          zc.cards.forEach((id, i) => {
            if (i < spots.length) zc.pos[id] = { x: spots[i].x, y: spots[i].y };
            else {
              const base = spots[spots.length - 1] ?? { x: 0.1, y: 0.1 };
              const k = spots.length ? i - spots.length + 1 : i;
              zc.pos[id] = { x: Math.min(1, base.x + k * 0.03), y: Math.min(FREE_Y_MAX, base.y + k * 0.01) };
            }
          });
        }
      }
      if (plan.areas?.length) {
        // areas: the setup's areas in order, each listing its zones (a zone may be in several)
        // setup-areas: a per-seat zone shows the viewed copy, every copy or one seat's (by deal position), by player or as zones
        const fill = (a: Area, zs: { key: string; copies?: 'all' | number; as?: 'zones' }[]) => {
          for (const az of zs) {
            const g = zoneOf[az.key];
            if (!g) continue;
            const perPlayer = !s.zones[g];
            const seat = typeof az.copies === 'number' ? dealOrder[az.copies] : undefined;
            const slot = !perPlayer ? g : az.copies === 'all' ? `${g}:*` : seat ? perPlayerZoneId(g, seat.id) : g;
            if (a.slots.includes(slot)) continue;
            a.slots.push(slot);
            if (perPlayer && az.as === 'zones') showAs(a, slot, 'zones');
          }
        };
        s.areas[0].slots = [];
        fill(s.areas[0], plan.areas[0].zones ?? []);
        if (plan.areas[0].private) s.areas[0].private = true;
        for (const pa of plan.areas.slice(1)) {
          const a: Area = { id: nextId(s, 'a'), name: pa.name, slots: [], ...(pa.private ? { private: true } : {}) };
          s.areas.push(a);
          fill(a, pa.zones);
        }
        const shown = new Set(s.areas.flatMap((a) => a.slots.map(slotGroup)));
        for (const slot of Object.values(zoneOf)) if (!shown.has(slot)) s.areas[0].slots.push(slot);
      }
      for (const c of plan.counters) {
        const counter: Counter = { id: nextId(s, 'c'), label: c.label, value: c.value };
        if (c.zone && zoneOf[c.zone] && s.zones[zoneOf[c.zone]]?.layout === 'counters') counter.zone = zoneOf[c.zone];
        s.counters.push(counter);
      }
      s.lastSetup = { ...setup };
      if (s.mode === 'turn') s.turn.active = seatOfPlayer(s, s.hostId)?.id ?? null;
      log(s, now, actor, `${who} applied ${setup.name}`, 'system');
      break;
    }
    case 'loadDeck': {
      if (s.decks[action.deck.id]) fail('DECK_LOADED', 'That deck is already loaded');
      let home: Zone;
      if (action.zone && s.zones[action.zone]) {
        home = s.zones[action.zone];
        noCards(home);
      }
      else {
        const piles = Object.values(s.decks).length;
        home = addZone(s, { name: action.deck.name, layout: 'pile', x: 0.1 + piles * 0.15, y: 0.1 }, 'pileRow');
      }
      const deck: TableDeck = { ...action.deck, homeZoneId: home.id };
      s.decks[deck.id] = deck;
      const ids = createInstances(s, deck);
      home.cards.push(...ids);
      log(s, now, actor, `${who} loaded ${deck.name} (${plural(ids.length)})`, 'system');
      break;
    }
    case 'reloadDeck': {
      const old = s.decks[action.deckId] ?? fail('NO_DECK', 'That deck is not loaded');
      removeDeckInstances(s, old.id).forEach((id) => touched.add(id));
      const home = s.zones[old.homeZoneId] ?? addZone(s, { name: action.deck.name, layout: 'pile' }, 'pileRow');
      const deck: TableDeck = { ...action.deck, id: old.id, homeZoneId: home.id };
      s.decks[deck.id] = deck;
      const ids = createInstances(s, deck);
      home.cards.push(...ids);
      log(s, now, actor, `${who} reloaded ${deck.name} (${plural(ids.length)})`, 'system');
      break;
    }
    case 'unloadDeck': {
      const d = s.decks[action.deck] ?? fail('NO_DECK', 'That deck is not loaded');
      removeDeckInstances(s, d.id).forEach((id) => touched.add(id));
      delete s.decks[d.id];
      if (d.private) {
        // private-cards: the owner's empty automatic pile goes, and the "Private" area once it has nothing else
        const pile = s.zones[d.homeZoneId];
        if (pile && !pile.cards.length && pile.kind === 'shared' && !Object.values(s.decks).some((x) => x.homeZoneId === pile.id)) {
          delete s.zones[pile.id];
          s.zoneOrder = s.zoneOrder.filter((x) => s.zones[x]);
          pruneAreaRefs(s);
        }
        const area = s.areas.find((a) => a.private);
        if (area && !area.slots.length && s.areas.length > 1) {
          s.areas = s.areas.filter((a) => a !== area);
          delete s.areaLocks[area.id];
        }
        log(s, now, actor, `${who} removed ${d.ownerId === actor ? 'their' : `${d.ownerName ?? 'a player'}'s`} private cards from the table`, 'system');
      } else log(s, now, actor, `${who} removed ${d.name} from the table`, 'system');
      break;
    }
    case 'pullPrivate': {
      const owner = action.deck.ownerId;
      if (!action.deck.private || !owner || (actor !== null && actor !== owner)) fail('NO_DECK', 'Only your own private cards can be pulled in');
      if (Object.values(s.decks).some((d) => d.private && d.ownerId === owner)) fail('DECK_LOADED', 'Your private cards are already on this table');
      if (!action.deck.defs.length) fail('NO_CARDS', 'Make some private cards first');
      if (s.decks[action.deck.id]) fail('DECK_LOADED', 'That deck is already loaded');
      const ownerName = action.deck.ownerName ?? playerName(s, owner);
      const ownerSeat = seatOfPlayer(s, owner);
      // private-cards-per-player-pile: the first pull makes one per-player "Private cards" pile, shown by player in the
      // Private area; named piles from before move into their owners' copies
      if (ownerSeat && !privatePileGroup(s)) {
        let area = s.areas.find((a) => a.private);
        if (!area) {
          area = { id: nextId(s, 'a'), name: 'Private', slots: [], private: true };
          s.areas.push(area);
        }
        const first = addZone(s, { name: 'Private cards', layout: 'pile', perPlayer: true, area: area.id, copies: 'all' }, 'end');
        s.settings.privateGroup = first.group!;
        for (const d of Object.values(s.decks)) {
          const old = d.private ? s.zones[d.homeZoneId] : undefined;
          const seat = d.ownerId ? seatOfPlayer(s, d.ownerId) : undefined;
          if (!old || old.kind !== 'shared' || !seat) continue;
          const mine = s.zones[perPlayerZoneId(first.group!, seat.id)];
          mine.cards.push(...old.cards);
          d.homeZoneId = mine.id;
          if (!Object.values(s.decks).some((x) => x.homeZoneId === old.id)) {
            delete s.zones[old.id];
            s.zoneOrder = s.zoneOrder.filter((x) => s.zones[x]);
          }
        }
        pruneAreaRefs(s);
      }
      // setup-private-cards: the pile for the owner's seat
      const group = privatePileGroup(s);
      let home = group && ownerSeat ? s.zones[perPlayerZoneId(group, ownerSeat.id)] : undefined;
      if (!home) {
        let area = s.areas.find((a) => a.private);
        if (!area) {
          area = { id: nextId(s, 'a'), name: 'Private', slots: [], private: true };
          s.areas.push(area);
        }
        home = addZone(s, { name: `${ownerName}'s cards`, layout: 'pile', area: area.id }, 'end');
      }
      const deck: TableDeck = { ...action.deck, ownerName, homeZoneId: home.id };
      s.decks[deck.id] = deck;
      const ids = createInstances(s, deck);
      home.cards.push(...ids);
      log(s, now, actor, `${ownerName} pulled in private cards (${plural(ids.length)})`, 'system');
      break;
    }
    case 'deckDefs': {
      const d = s.decks[action.deck] ?? fail('NO_DECK', 'That deck is not loaded');
      const keep = new Set(action.defs.map((x) => x.id));
      const had = new Set(d.defs.map((x) => x.id));
      // deleted cards leave the table
      const gone = new Set(Object.values(s.cards).filter((c) => c.deckId === d.id && !keep.has(c.defId)).map((c) => c.id));
      for (const z of Object.values(s.zones)) {
        z.cards = z.cards.filter((c) => !gone.has(c));
        for (const c of gone) delete z.pos[c];
      }
      for (const c of gone) {
        delete s.cards[c];
        touched.add(c);
      }
      d.defs = action.defs;
      d.versionId = action.versionId;
      // new cards arrive in the owner's pile; the others keep their place, face and rotation
      const fresh = action.defs.filter((x) => !had.has(x.id));
      if (fresh.length) {
        let home = s.zones[d.homeZoneId];
        // private-cards-per-player-pile: a removed home falls back to the owner's copy of the private pile
        const g = privatePileGroup(s);
        const seat = d.ownerId ? seatOfPlayer(s, d.ownerId) : undefined;
        if (!home && g && seat) {
          home = s.zones[perPlayerZoneId(g, seat.id)];
          if (home) d.homeZoneId = home.id;
        }
        if (!home) {
          const area = s.areas.find((a) => a.private);
          home = addZone(s, { name: `${d.ownerName ?? d.name}`, layout: 'pile', area: area?.id }, 'end');
          d.homeZoneId = home.id;
        }
        const ids = createInstances(s, { ...d, defs: fresh });
        home.cards.push(...ids);
      }
      // edited faces need nothing more: cards draw from the deck's definitions
      log(s, now, actor, `${d.ownerName ?? 'Someone'} updated private cards`, 'system');
      break;
    }
    case 'seatJoin': {
      const p = action.player;
      if (seatOfPlayer(s, p.playerId)) break;
      let seat: Seat | undefined;
      if (action.seatId) {
        seat = s.seats.find((x) => x.id === action.seatId);
        if (!seat) fail('NO_SEAT', 'That seat no longer exists');
        if (seat!.playerId) fail('SEAT_TAKEN', 'That seat is taken');
      } else {
        // Prefer the seat this player left (their hand is still there), then any empty seat.
        const mine = s.vacated.find((v) => v.playerId === p.playerId);
        seat = (mine && s.seats.find((x) => x.id === mine.seatId && !x.playerId)) || s.seats.find((x) => !x.playerId);
      }
      if (!seat) {
        const limit = Math.min(s.settings.seatLimit ?? MAX_SEATS, MAX_SEATS);
        if (s.seats.length >= limit) fail('TABLE_FULL', 'All seats are taken');
        seat = addSeat(s);
      }
      // setup-private-cards: a departed player's private cards leave the seat's private pile when someone else takes it
      const group = s.settings.privateGroup;
      const pile = group ? s.zones[perPlayerZoneId(group, seat.id)] : undefined;
      if (pile) {
        for (const d of Object.values(s.decks)) {
          if (!d.private || d.homeZoneId !== pile.id || d.ownerId === p.playerId) continue;
          removeDeckInstances(s, d.id).forEach((id) => touched.add(id));
          delete s.decks[d.id];
          log(s, now, null, `${d.ownerName ?? 'A player'}'s private cards left the table`, 'system');
        }
      }
      seat.playerId = p.playerId;
      seat.name = p.name;
      seat.color = p.color;
      s.vacated = s.vacated.filter((v) => v.seatId !== seat!.id);
      s.spectators = s.spectators.filter((x) => x.playerId !== p.playerId);
      if (action.guest) {
        // pass-and-play: a guest on the host's phone is never the host and never inherits the host role
        if (!s.guests.includes(p.playerId)) s.guests.push(p.playerId);
      } else s.seatedOrder = s.seatedOrder.filter((x) => x !== p.playerId).concat(p.playerId);
      log(s, now, p.playerId, `${p.name} joined seat ${s.seats.indexOf(seat) + 1}`, 'system');
      if (!action.guest && !seatOfPlayer(s, s.hostId)) {
        s.hostId = p.playerId;
        log(s, now, null, `${p.name} is now the host`, 'system');
      }
      break;
    }
    case 'spectate': {
      const p = action.player;
      if (seatOfPlayer(s, p.playerId) || s.spectators.some((x) => x.playerId === p.playerId)) break;
      s.spectators.push(p);
      log(s, now, p.playerId, `${p.name} is watching`, 'system');
      break;
    }
    case 'seatLeave': {
      const pid = action.playerId;
      const spect = s.spectators.find((x) => x.playerId === pid);
      if (spect) {
        s.spectators = s.spectators.filter((x) => x !== spect);
        log(s, now, pid, `${spect.name} stopped watching`, 'system');
        break;
      }
      const seat = seatOfPlayer(s, pid);
      if (!seat) break;
      s.guests = s.guests.filter((x) => x !== pid);
      const name = seat.name;
      const wasActive = s.turn.active === seat.id;
      seat.playerId = null;
      s.seatedOrder = s.seatedOrder.filter((x) => x !== pid);
      s.seeRequests = s.seeRequests.filter((r) => r.from !== pid && r.seatId !== seat.id);
      for (const [a, p] of Object.entries(s.areaLocks)) if (p === pid) delete s.areaLocks[a];
      s.views = s.views.filter((v) => v.player !== pid && s.zones[v.zone]?.seatId !== seat.id);
      for (const c of Object.values(s.cards)) {
        c.shownTo = c.shownTo.filter((x) => x !== pid);
        c.peekedBy = c.peekedBy.filter((x) => x !== pid);
        if (c.shownBy === pid) {
          c.shownTo = [];
          c.shownBy = null;
        }
      }
      const verb = action.reason === 'kicked' ? 'was removed from the table' : 'left';
      log(s, now, pid, `${name} ${verb}`, 'system');
      // the seat is kept while its hand or any of its per-player copies hold cards
      const held = Object.values(s.zones).some((z) => z.seatId === seat.id && z.cards.length);
      if (held) s.vacated.push({ seatId: seat.id, playerId: pid, playerName: name });
      else if (s.settings.seatLimit === null) removeSeat(s, seat.id);
      if (wasActive && s.mode === 'turn') {
        s.turn.active = nextSeat(s, seat.id);
        if (s.turn.active === seat.id) s.turn.active = null;
        log(s, now, null, `${activePlayerName(s)}'s turn`, 'turn');
      }
      if (s.hostId === pid) {
        const next = s.seatedOrder.find((x) => ctx.connected.has(x)) ?? s.seatedOrder[0];
        if (next) {
          s.hostId = next;
          log(s, now, null, `${playerName(s, next)} is now the host`, 'system');
        }
      }
      break;
    }
    case 'renamePlayer': {
      const seat = seatOfPlayer(s, action.playerId);
      if (seat) {
        seat.name = action.name;
        seat.color = action.color;
      }
      const sp = s.spectators.find((x) => x.playerId === action.playerId);
      if (sp) {
        sp.name = action.name;
        sp.color = action.color;
      }
      break;
    }
    default: {
      const never: never = action;
      fail('BAD_ACTION', `Unknown action ${(never as any).type}`);
    }
  }
  normalizeOrder(s); // per-player copies stay together whatever changed the order
  forgetMovers(prev, s, placedBy, action.type === 'shuffle' ? action.zone : null);
  return res;
}

/** out-of-turn-play: a card that changed zone other than by a player's move, or was shuffled, shows no mover. */
function forgetMovers(prev: TableState, s: TableState, placedBy: Set<string>, shuffled: string | null) {
  const was = locate(prev);
  for (const z of Object.values(s.zones))
    for (const id of z.cards) {
      const c = s.cards[id];
      if (!c.by || placedBy.has(id)) continue;
      if (z.id === shuffled || was.get(id) !== z.id) delete c.by;
    }
}

function cardOrder(d: TableDeck, c: CardInst): number {
  const i = d.defs.findIndex((x) => x.id === c.defId);
  return i * 10000 + c.copyNo;
}

function applySeatLimit(s: TableState, limit: number | null) {
  const seated = s.seats.filter((x) => x.playerId).length;
  if (limit !== null && limit < seated) fail('TOO_FEW_SEATS', `There are already ${seated} seated players`);
  // empty-seat-cleanup: a seat is removable only when none of its zones hold cards
  const holding = (seatId: string) => Object.values(s.zones).find((z) => z.seatId === seatId && z.cards.length);
  const removable = () => [...s.seats].reverse().find((x) => !x.playerId && !holding(x.id));
  if (limit === null) {
    let r;
    while ((r = removable())) removeSeat(s, r.id);
  } else {
    while (s.seats.length < limit) addSeat(s);
    while (s.seats.length > limit) {
      const r = removable();
      if (!r) {
        const seat = [...s.seats].reverse().find((x) => !x.playerId && holding(x.id));
        if (!seat) fail('TOO_FEW_SEATS', 'Empty seats still hold cards; resolve them first');
        const z = holding(seat!.id)!;
        const where = z.kind === 'hand' ? 'their hand' : zonePlace(s, z);
        const name = s.vacated.find((v) => v.seatId === seat!.id)?.playerName ?? (seat!.name || `Seat ${s.seats.indexOf(seat!) + 1}`);
        fail('TOO_FEW_SEATS', `${name}'s seat still holds cards in ${where}`);
      }
      removeSeat(s, r!.id);
    }
  }
  s.settings.seatLimit = limit;
}

// ---------------------------------------------------------------------------
// Engine with single-step undo
// ---------------------------------------------------------------------------

export interface UndoInfo {
  actor: string;
  at: number;
  prev: TableState;
  /** free-zone-group-tools: back-to-back moves with the same key keep the first snapshot (`moved:<zone>`). */
  merge?: string;
}

const zoneOfCard = (s: TableState, id: string) => Object.values(s.zones).find((z) => z.cards.includes(id))?.id ?? '';

/** log-rewind: how many table states can be gone back to. */
export const REWIND_MAX = 50;

/** log-rewind: actions that change no table state that going back restores (they keep no history entry). */
const NO_HISTORY = new Set([
  'spectate',
  'renamePlayer',
  'autoHost',
  'autoPass',
  'passwordChanged',
  'setHost',
  'settings',
  'setMode',
  'endTurn',
  'reverse',
  'skip',
  'setActive',
  'seeAsk',
  'seeRespond',
  'seeCancel',
  'seeDrop',
  'requestExpire',
  'view',
  'unview',
  'areaEdit',
  'dicePick',
]);

/** log-rewind: membership and deck changes cannot be rolled back: going back stops at them. */
const HISTORY_BARRIER = new Set([
  'seatJoin',
  'seatLeave',
  'loadDeck',
  'reloadDeck',
  'pullPrivate',
  'deckDefs',
  'applySetup',
  'reset',
  'unloadDeck',
  'clearSeat',
  'moveSeat',
  'resolveVacated',
]);

/** dice-zones: a restored table keeps the players' current dice selections, as far as its dice allow. */
function keepPicks(restored: TableState, cur: TableState) {
  const now = new Set(Object.values(cur.zones).map(slotOf));
  // a zone that comes back with this keeps the selections it went with
  const back = Object.entries(restored.dicePicks ?? {}).filter(([zone]) => !now.has(zone));
  const picks = { ...Object.fromEntries(back), ...structuredClone(cur.dicePicks ?? {}) };
  if (Object.keys(picks).length) restored.dicePicks = picks;
  else delete restored.dicePicks;
  prunePicks(restored);
}

export interface HistoryEntry {
  logId: number;
  state: TableState;
}

export class TableEngine {
  undo: UndoInfo | null = null;
  /** log-rewind: the most recent table states, oldest first; each is the table right after log entry `logId`. */
  history: HistoryEntry[] = [];
  constructor(public state: TableState) {}

  /** log-rewind: the log ids that can be gone back to (every kept state but the newest, which is now). */
  rewindable(): number[] {
    return this.history.slice(0, -1).map((h) => h.logId);
  }

  private record(action: AnyAction, before: number) {
    if (NO_HISTORY.has(action.type)) return;
    if (HISTORY_BARRIER.has(action.type)) this.history = [];
    const s = this.state;
    if (s.logSeq > before) {
      this.history.push({ logId: s.logSeq, state: structuredClone(s) });
      if (this.history.length > REWIND_MAX) this.history.splice(0, this.history.length - REWIND_MAX);
    } else if (this.history.length) {
      // a change that wrote no log line belongs to the newest state
      this.history[this.history.length - 1].state = structuredClone(s);
    }
  }

  dispatch(action: AnyAction, actor: string | null, ctx: Ctx): ReduceResult {
    if (action.type === 'undo') return this.applyUndo(actor, ctx);
    if (action.type === 'rewind') return this.applyRewind(action.to, actor, ctx);
    const prev = this.state;
    const res = reduce(prev, action, actor, ctx);
    this.state = res.state;
    this.record(action, prev.logSeq);
    // request bookkeeping (expiry, an asker leaving the view) is not anyone's action: it must not end an undo window
    if (action.type === 'requestExpire' || action.type === 'seeDrop' || action.type === 'dicePick') return res;
    if (actor && UNDOABLE.has(action.type)) {
      // free-zone-group-tools: one Undo takes back a run of step moves
      const key = action.type === 'arrangeCards' && action.verb === 'moved' ? `moved:${zoneOfCard(prev, action.cards[0])}` : undefined;
      const keep = key && this.undo?.merge === key && this.undo.actor === actor && ctx.now - this.undo.at <= MOVE_MERGE_MS;
      this.undo = { actor, at: ctx.now, prev: keep ? this.undo!.prev : prev, ...(key ? { merge: key } : {}) };
    } else this.undo = null;
    return res;
  }

  canUndo(actor: string, now: number): boolean {
    return !!this.undo && this.undo.actor === actor && now - this.undo.at <= UNDO_WINDOW_MS;
  }

  private applyUndo(actor: string | null, ctx: Ctx): ReduceResult {
    if (!actor || !this.undo || this.undo.actor !== actor) throw new ActionError('NO_UNDO', 'Nothing to undo');
    if (ctx.now - this.undo.at > UNDO_WINDOW_MS) throw new ActionError('UNDO_EXPIRED', 'Too late to undo');
    if (!seatOfPlayer(this.state, actor)) throw new ActionError('SPECTATOR', 'Spectators cannot change the table');
    const cur = this.state;
    const restored: TableState = structuredClone(this.undo.prev);
    // log-rewind: the states the undo takes back are no longer there to go back to
    const base = this.undo.prev.logSeq;
    this.history = this.history.filter((h) => h.logId <= base);
    // Keep the history: the log and id sequence move forward.
    restored.log = structuredClone(cur.log);
    restored.logSeq = cur.logSeq;
    restored.idSeq = Math.max(restored.idSeq, cur.idSeq);
    // an undo must not bring back a request that has been answered, cancelled or has expired since
    restored.seeRequests = structuredClone(cur.seeRequests ?? []);
    // dice-zones: nobody's dice selection is undone
    keepPicks(restored, cur);
    // area locks and Show views are not undone; areas come back with the zones they show
    restored.areaLocks = structuredClone(cur.areaLocks ?? {});
    restored.views = structuredClone(cur.views ?? []).filter((v) => restored.zones[v.zone]);
    // Membership may not be rolled back by an undo (it cannot have changed: any seat change clears undo).
    log(restored, ctx.now, actor, `${playerName(restored, actor)} undid their last action`, 'action', undefined, true);
    const touched = new Set([...Object.keys(cur.cards), ...Object.keys(restored.cards)]);
    const before = locate(cur);
    const after = locate(restored);
    const items = [...after.entries()]
      .filter(([c, z]) => before.get(c) !== z && before.has(c))
      .map(([card, to]) => ({ card, from: before.get(card)!, to }));
    this.state = restored;
    this.undo = null;
    return { state: restored, touched, anims: items.length ? [{ kind: 'move', actor, items }] : [] };
  }

  /** log-rewind: the table as it was right after log entry `to`, everything since undone; itself one undoable state. */
  private applyRewind(to: number, actor: string | null, ctx: Ctx): ReduceResult {
    if (!actor) throw new ActionError('NO_HISTORY', 'Nothing to go back to');
    if (!seatOfPlayer(this.state, actor)) throw new ActionError('SPECTATOR', 'Spectators cannot change the table');
    const at = this.history.findIndex((h) => h.logId === to);
    if (at < 0 || at === this.history.length - 1) throw new ActionError('NO_HISTORY', 'That point can no longer be gone back to');
    const cur = this.state;
    const undone = this.history.length - 1 - at;
    const restored: TableState = structuredClone(this.history[at].state);
    // what goes back: cards, zones, areas, counters and notes; what stays: the log, people, settings, turn and locks
    restored.log = structuredClone(cur.log);
    restored.logSeq = cur.logSeq;
    restored.idSeq = Math.max(restored.idSeq, cur.idSeq);
    restored.seeRequests = structuredClone(cur.seeRequests ?? []);
    restored.areaLocks = structuredClone(cur.areaLocks ?? {});
    restored.views = structuredClone(cur.views ?? []).filter((v) => restored.zones[v.zone]);
    keepPicks(restored, cur);
    restored.hostId = cur.hostId;
    restored.settings = structuredClone(cur.settings);
    restored.mode = cur.mode;
    restored.turn = structuredClone(cur.turn);
    restored.seats = structuredClone(cur.seats);
    restored.spectators = structuredClone(cur.spectators);
    restored.guests = structuredClone(cur.guests);
    restored.seatedOrder = structuredClone(cur.seatedOrder);
    restored.vacated = structuredClone(cur.vacated);
    const entry = cur.log.find((e) => e.id === to);
    const what = entry ? `“${entry.text}”` : 'an earlier point';
    log(restored, ctx.now, actor, `${playerName(restored, actor)} went back to ${what}, undoing ${undone === 1 ? '1 action' : `${undone} actions`}`, 'system');
    restored.log[restored.log.length - 1].announce = true;
    const touched = new Set([...Object.keys(cur.cards), ...Object.keys(restored.cards)]);
    const before = locate(cur);
    const after = locate(restored);
    const items = [...after.entries()]
      .filter(([c, z]) => before.get(c) !== z && before.has(c))
      .map(([card, to]) => ({ card, from: before.get(card)!, to }));
    this.state = restored;
    this.undo = { actor, at: ctx.now, prev: cur };
    this.history.push({ logId: restored.logSeq, state: structuredClone(restored) });
    if (this.history.length > REWIND_MAX) this.history.splice(0, this.history.length - REWIND_MAX);
    return { state: restored, touched, anims: items.length ? [{ kind: 'move', actor, items }] : [] };
  }
}
