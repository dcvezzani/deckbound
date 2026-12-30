import { z } from 'zod';
import { CardDefSchema, ImageIdSchema, type CardDef } from './cards.js';
import { DiceListSchema, DiceFromSchema, DiceSetSchema, type DicePicks, type DiceRoll, type DiceSet } from './dice.js';
import type { Plan } from './setups.js';

export const MAX_SEATS = 12;
export const UNDO_WINDOW_MS = 10_000;

export type TableMode = 'realtime' | 'turn';
export type ZoneLayout = 'pile' | 'spread' | 'column' | 'free' | 'counters' | 'text' | 'dice';
export type ZoneWidth = 'fit' | 'half' | 'full';
export const LAYOUTS = ['pile', 'spread', 'column', 'free', 'counters', 'text', 'dice'] as const;
/** Counter, text and dice zones hold no cards. */
export const holdsCards = (layout: ZoneLayout): boolean => layout !== 'counters' && layout !== 'text' && layout !== 'dice';
/** free-zone-group-tools: a free zone grows downwards; y is in units of its 190px base height. */
export const FREE_Y_MAX = 50;
/** text-zones: the longest text a text zone holds. */
export const ZONE_TEXT_MAX = 500;
const WIDTHS = ['fit', 'half', 'full'] as const;

/** Width a zone takes in the board's flow when the host has not chosen one (zone-arrangement). */
export function defaultZoneWidth(layout: ZoneLayout): ZoneWidth {
  return layout === 'pile' || layout === 'column' ? 'fit' : 'full'; // counters, text, dice: full
}
/** shared: one zone for everyone; hand: a seat's private hand; player: one copy per seat of a per-player zone. */
export type ZoneKind = 'shared' | 'hand' | 'player';

/** A deck snapshot loaded onto a table. Never changes after load (until reload). */
export interface TableDeck {
  id: string;
  sourceDeckId: string | null;
  versionId: string | null;
  name: string;
  backImageId?: string;
  defs: CardDef[];
  /** Zone the deck's cards start in on load/reset. */
  homeZoneId: string;
  /** private-cards: a player's private deck, pulled in by its owner */
  private?: boolean;
  ownerId?: string;
  ownerName?: string;
  /** marker-placement: where player markers sit on this deck's cards (the badge's centre, fractions of the card); absent = top-left */
  markerSpot?: MarkerSpot;
}

/** marker-placement: a point on a card, as fractions (0..1) of its width and height. */
export interface MarkerSpot {
  x: number;
  y: number;
}

export interface CardInst {
  id: string;
  deckId: string;
  defId: string;
  copyNo: number;
  copyOf: number;
  faceUp: boolean;
  /** card-rotation: steps of 45° clockwise, 1..7; absent = upright. Public, like faceUp. */
  rot?: number;
  /** Player ids the card is currently shown to; '*' = everyone. */
  shownTo: string[];
  shownBy: string | null;
  peekedBy: string[];
  /** out-of-turn-play: the seat of the player who last moved the card into its current zone (missing = nobody). */
  by?: string;
}

export interface Zone {
  id: string;
  name: string;
  kind: ZoneKind;
  /** For hand and per-player zones: the seat id that owns it. */
  seatId: string | null;
  /** For per-player zones: the definition shared by every seat's copy (copy id = `<group>:<seatId>`). */
  group?: string;
  layout: ZoneLayout;
  color: string;
  x: number;
  y: number;
  /** Ordered instance ids; index 0 is the top of a pile / leftmost in a spread. */
  cards: string[];
  /** Positions of cards in free layout, 0..1 relative to the zone. */
  pos: Record<string, { x: number; y: number }>;
  /** Width in the board's flow; missing = derived from the layout (defaultZoneWidth). */
  width?: ZoneWidth;
  /** Start a new row in the board's flow. */
  newRow?: boolean;
  /** compact-zones-by-player: small cards, only the room they need. */
  compact?: boolean;
  /** overlapping-columns: a column that overlaps its overlapping neighbours, with bigger cards. */
  overlap?: boolean;
  /** in-place-drop: how carried cards are placed (missing = each player's own default). */
  drop?: 'inplace' | 'lens';
  /** free-zone-arrange: snapping in a free zone ('grid' = cards and grid; missing = each player's own switches). */
  snap?: 'off' | 'cards' | 'grid';
  /** zone-arrival-face: every card placed here turns this way (missing = Default). */
  face?: 'up' | 'down';
  /** text-zones: what a text zone says (plain text, line breaks kept). */
  text?: string;
  /** free-zone-height: a free zone's set height, in units of its 190px base (missing = fit its cards). */
  h?: number;
  /** free-zone-height: the zone stays at `h` and cards stop at its bottom edge. */
  lockH?: boolean;
  /** free-zone-card-positions: where cards belong, in order (same units as `pos`). */
  slots?: { x: number; y: number }[];
  /** free-zone-card-positions: false turns snapping to the positions off (missing = on). */
  slotSnap?: false;
  /** dice-zones: the dice it holds and the table default. */
  dice?: DiceSet;
  /** dice-zones: what each rolled die reads (missing = not rolled yet). */
  diceValues?: Record<string, number>;
  /** dice-zones: the last roll here. */
  lastRoll?: DiceRoll;
}

export interface Seat {
  id: string;
  playerId: string | null;
  name: string;
  color: string;
}

export interface Participant {
  playerId: string;
  name: string;
  color: string;
}

export interface Counter {
  id: string;
  label: string;
  value: number;
  /** The counter zone it is shown in; missing = the first counter zone on the table. */
  zone?: string;
}

/**
 * A named screen of zones. A slot is a shared zone id, or a per-player group id (each viewer sees
 * the copy of the seat whose table they are looking at). A zone may be in several areas.
 */
export interface Area {
  id: string;
  name: string;
  slots: string[];
  /** private-cards: the "Private" area made by pulling private cards in (or a setup's) */
  private?: boolean;
  /** per-area-zone-views: the per-player slots this area draws as ordinary zones (the rest show by player). */
  asZones?: string[];
}

/** Show: `player` is privately looking at the hidden cards of `zone` (a hand, or face-down cards). Everyone can see this. */
export interface ZoneViewing {
  player: string;
  zone: string;
  at: number;
}

export interface LogEntry {
  id: number;
  at: number;
  actor: string | null;
  text: string;
  /** Per-player alternative text revealing details only that player may know. */
  privateText?: Record<string, string>;
  kind: 'action' | 'system' | 'turn';
  /** Card-action entries can be hidden by players who turn off card-action messages in room chat. */
  cardAction?: boolean;
  /** hands-while-viewing: cards moved into or out of another player's hand; every participant is told prominently. */
  announce?: true;
  /** log-turn-markers: number of cards a "played" entry moved from the actor's hand. */
  played?: number;
  /** log-moved-tag: number of cards a move entry (not a play) moved. */
  moved?: number;
  /** free-zone-group-tools: this entry stands in for an earlier one (back-to-back moves share one line). */
  replaces?: number;
}

/** card-rotation: a card turns in eight 45° steps. */
export const ROT_STEPS = 8;
export const rotNorm = (n: number) => ((Math.trunc(n) % ROT_STEPS) + ROT_STEPS) % ROT_STEPS;

/** request-expiry: how long a request to see a hand waits for an answer. */
export const REQUEST_TTL_MS = 5000;

/** request-hand-view: a seated player asks to see another player's whole hand; allowing shows the hand's cards. */
export interface SeeRequest {
  id: string;
  from: string; // asking player
  seatId: string; // hand owner seat
  at: number;
}


export interface Vacated {
  seatId: string;
  playerId: string;
  playerName: string;
}

export const MIN_IDLE_DAYS = 1;
export const MAX_IDLE_DAYS = 30;
export const DEFAULT_IDLE_DAYS = 1;

/** collapsible-hands: how a hand dock shows: open, a thin bar, or a bar while it is empty. */
export type HandView = 'open' | 'collapsed' | 'auto';
export const HAND_VIEWS = ['open', 'collapsed', 'auto'] as const;

export interface TableSettings {
  name: string;
  seatLimit: number | null;
  visibility: 'public' | 'private';
  spectatorsAllowed: boolean;
  openHands: boolean;
  playersMaySwitchMode: boolean;
  /** async-turns: a turn-based table closes after this many days without an action. */
  idleDays: number;
  locked: boolean;
  hasPassword: boolean;
  /** collapsible-hands: the table's default hand view (missing on older tables = open). */
  handView?: HandView;
  /** draw-count: how many cards a pile's Draw takes for players who haven't picked their own (missing = 1). */
  drawCount?: number;
  /** out-of-turn-play: in turn-based mode, only the active player changes shared zones (missing = relaxed). */
  turnRule?: 'strict';
  /** setup-private-cards: the per-player pile group a setup made for players' private cards (missing = none). */
  privateGroup?: string;
  /** private-cards-per-player-pile: the applied setup pulls in every seated player's private cards, late joiners too. */
  privatePull?: boolean;
}

export interface TableState {
  id: string;
  createdAt: number;
  hostId: string;
  settings: TableSettings;
  mode: TableMode;
  turn: { active: string | null; direction: 1 | -1 };
  seats: Seat[];
  spectators: Participant[];
  zones: Record<string, Zone>;
  zoneOrder: string[];
  cards: Record<string, CardInst>;
  decks: Record<string, TableDeck>;
  counters: Counter[];
  notes: string;
  log: LogEntry[];
  logSeq: number;
  vacated: Vacated[];
  /** Monotonic id source for zones, seats, counters etc. (deterministic across replay). */
  idSeq: number;
  /** Seat ids in the order players first sat, used for host auto-transfer. */
  seatedOrder: string[];
  /** pass-and-play: players that are guests on the host's phone (never host, never in seatedOrder). Older tables lack it. */
  guests: string[];
  /** The setup last applied to this table (table-setups: Play again). */
  lastSetup?: { id: string; versionId: string; name: string; slots?: Record<string, string> };
  /** request-hand-view: pending asks to see a hand (defaults to empty for older stored tables). */
  seeRequests: SeeRequest[];
  /** 1 once zoneOrder (not x/y) drives the board layout; see migrateState. */
  zoneLayoutVersion?: number;
  /** The table's areas in tab order (at least one). */
  areas: Area[];
  /** area id -> the player editing it; one editor per area. */
  areaLocks: Record<string, string>;
  /** Show: who is looking at which hidden cards. */
  views: ZoneViewing[];
  /** dice-zones: each player's own dice selections (missing on older tables). */
  dicePicks?: DicePicks;
}

// ---------------------------------------------------------------------------
// Actions (the same shape on the wire, with card references as opaque handles,
// and inside the reducer, with card references resolved to instance ids).
// ---------------------------------------------------------------------------

const id = z.string().min(1).max(100);
const cardList = z.array(id).min(1).max(600);
const zoneColor = z.string().regex(/^#[0-9a-fA-F]{6}$/);
/** free-zone-card-positions: a free zone's card positions. */
const slotList = z.array(z.object({ x: z.number().min(0).max(1), y: z.number().min(0).max(FREE_Y_MAX) })).max(520);

/** zone-library: a zone's definition as saved to a player's library (no cards). */
export const ZoneDefSchema = z.object({
  name: z.string().trim().min(1).max(40),
  layout: z.enum(LAYOUTS),
  color: zoneColor.optional(),
  width: z.enum(WIDTHS).optional(),
  newRow: z.boolean().optional(),
  compact: z.boolean().optional(),
  overlap: z.boolean().optional(),
  drop: z.enum(['inplace', 'lens']).optional(),
  snap: z.enum(['off', 'cards', 'grid']).optional(),
  face: z.enum(['up', 'down']).optional(),
  perPlayer: z.boolean().optional(),
  text: z.string().max(ZONE_TEXT_MAX).optional(),
  dice: DiceSetSchema.optional(),
  h: z.number().min(0.5).max(FREE_Y_MAX).optional(),
  lockH: z.boolean().optional(),
  slots: slotList.optional(),
  slotSnap: z.boolean().optional(),
});
export type ZoneDef = z.infer<typeof ZoneDefSchema>;
/** zone-library-groups: a saved set of zones, in board order. */
export const ZoneGroupSchema = z.object({ zones: z.array(ZoneDefSchema).min(2).max(100) });
export type ZoneGroup = z.infer<typeof ZoneGroupSchema>;
/** zone-library-groups: what a saved entry holds: one zone or a group. */
export const SavedDefSchema = z.union([ZoneGroupSchema, ZoneDefSchema]);
export type SavedDef = ZoneDef | ZoneGroup;
export const isZoneGroup = (d: SavedDef): d is ZoneGroup => Array.isArray((d as ZoneGroup).zones);
export interface SavedZone {
  id: string;
  name: string;
  def: SavedDef;
  updatedAt: number;
}

export const TableDeckSchema = z.object({
  id,
  sourceDeckId: z.string().nullable(),
  versionId: z.string().nullable(),
  name: z.string().max(100),
  backImageId: ImageIdSchema.optional(),
  defs: z.array(CardDefSchema),
  homeZoneId: id,
  private: z.boolean().optional(),
  ownerId: z.string().optional(),
  ownerName: z.string().max(60).optional(),
});

export const ActionSchema = z.discriminatedUnion('type', [
  // --- cards
  z.object({
    type: z.literal('move'),
    cards: cardList,
    to: id,
    index: z.number().int().min(0).optional(),
    face: z.enum(['up', 'down']).optional(),
    // multi-zone-selection: a face per card (wins over `face`), e.g. hand cards played face up among others that keep theirs
    faces: z.record(z.string(), z.enum(['up', 'down'])).optional(),
    pos: z.object({ x: z.number().min(0).max(1), y: z.number().min(0).max(1) }).optional(),
    /** free-zone-arrange: each card's spot in a free zone (wins over `pos`). */
    positions: z.record(z.string(), z.object({ x: z.number().min(0).max(1), y: z.number().min(0).max(FREE_Y_MAX) })).optional(),
  }),
  z.object({ type: z.literal('flip'), cards: cardList }),
  z.object({ type: z.literal('flipZone'), zone: id, face: z.enum(['up', 'down']).optional() }),
  // card-rotation: exactly one of `by` (steps of 45° clockwise, may be negative) or `to` (0..7, 0 = upright)
  z.object({ type: z.literal('rotate'), cards: cardList, by: z.number().int().min(-7).max(7).optional(), to: z.number().int().min(0).max(7).optional() }),
  // reverse-order: reverse the selected cards among the places they occupy in their zone, or every card in a zone
  z.object({ type: z.literal('reverseCards'), cards: cardList }),
  z.object({ type: z.literal('reverseZone'), zone: id }),
  /** free-zone-arrange: new spots for selected cards in one free zone (Align tools). */
  z.object({
    type: z.literal('arrangeCards'),
    cards: cardList,
    positions: z.record(z.string(), z.object({ x: z.number().min(0).max(1), y: z.number().min(0).max(FREE_Y_MAX) })),
    verb: z.enum(['aligned', 'spaced', 'moved']).optional(),
  }),
  /** free-zone-group-tools: the selected cards become one layer in their free zone's stacking order. */
  z.object({ type: z.literal('layerCards'), cards: cardList, to: z.enum(['front', 'top', 'bottom', 'back']) }),
  z.object({ type: z.literal('rotateZone'), zone: id, by: z.number().int().min(-7).max(7).optional(), to: z.number().int().min(0).max(7).optional() }),
  z.object({ type: z.literal('shuffle'), zone: id }),
  z.object({
    type: z.literal('cut'),
    zone: id,
    depth: z.number().int().min(1).optional(),
    mode: z.enum(['complete', 'split']).default('complete'),
  }),
  z.object({
    type: z.literal('draw'),
    zone: id,
    count: z.number().int().min(1).max(500),
    from: z.enum(['top', 'bottom', 'random']),
    to: id.optional(),
    face: z.enum(['up', 'down']).optional(),
  }),
  z.object({
    type: z.literal('deal'),
    zone: id,
    count: z.number().int().min(1).max(500),
    seats: z.array(id).min(1).max(12),
    startSeat: id.optional(),
    face: z.enum(['up', 'down']).default('down'),
  }),
  z.object({ type: z.literal('show'), cards: cardList, to: z.union([z.literal('all'), z.array(id).min(1)]) }),
  z.object({ type: z.literal('unshow'), cards: cardList }),
  z.object({
    type: z.literal('peek'),
    cards: cardList.optional(),
    zone: id.optional(),
    count: z.number().int().min(1).max(500).optional(),
  }),
  z.object({ type: z.literal('unpeek'), cards: cardList.optional() }),
  /** `deck` (gather-by-deck): only that loaded deck's cards are gathered. */
  z.object({ type: z.literal('gather'), zones: z.union([z.literal('all'), z.array(id).min(1)]), to: id, deck: id.optional() }),
  // --- request-hand-view
  z.object({ type: z.literal('seeAsk'), seat: id }),
  z.object({ type: z.literal('seeRespond'), requestId: id, approve: z.boolean() }),
  z.object({ type: z.literal('seeCancel'), requestId: id }),
  // --- zones
  z.object({
    type: z.literal('zoneAdd'),
    name: z.string().min(1).max(40),
    layout: z.enum(LAYOUTS),
    color: zoneColor.optional(),
    width: z.enum(WIDTHS).optional(),
    newRow: z.boolean().optional(),
    compact: z.boolean().optional(),
    overlap: z.boolean().optional(),
    drop: z.enum(['inplace', 'lens']).optional(),
    snap: z.enum(['off', 'cards', 'grid']).optional(),
    face: z.enum(['up', 'down']).optional(),
    /** One copy of the zone for every seat (per-player zone). */
    perPlayer: z.boolean().optional(),
    /** The area it is placed in; missing = the first area. */
    area: id.optional(),
    /** One per player: which copies the area shows ('viewed' by default, 'all', or one seat id). */
    copies: z.string().min(1).max(100).optional(),
    /** per-area-zone-views: a per-player zone drawn as zones in its area. */
    as: z.literal('zones').optional(),
    x: z.number().min(0).max(1).optional(),
    y: z.number().min(0).max(1).optional(),
    /** zone-library: the rest of a saved zone's definition (each only where the layout has it). */
    text: z.string().max(ZONE_TEXT_MAX).optional(),
    dice: DiceSetSchema.optional(),
    h: z.number().min(0.5).max(FREE_Y_MAX).optional(),
    lockH: z.boolean().optional(),
    slots: slotList.optional(),
    slotSnap: z.boolean().optional(),
  }),
  z.object({
    type: z.literal('zoneUpdate'),
    zone: id,
    name: z.string().min(1).max(40).optional(),
    layout: z.enum(LAYOUTS).optional(),
    color: zoneColor.optional(),
    /** null returns to the layout's default width. */
    width: z.enum(WIDTHS).nullable().optional(),
    newRow: z.boolean().optional(),
    compact: z.boolean().optional(),
    overlap: z.boolean().optional(),
    /** null returns to each player's own default. */
    drop: z.enum(['inplace', 'lens']).nullable().optional(),
    /** null returns to each player's own switches. */
    snap: z.enum(['off', 'cards', 'grid']).nullable().optional(),
    /** null returns to Default. */
    face: z.enum(['up', 'down']).nullable().optional(),
    /** dice-zones: the dice and the table default. */
    dice: DiceSetSchema.optional(),
    /** split-dice-colors: with `dice`: which die each die that was split off was before. */
    diceFrom: DiceFromSchema.optional(),
    x: z.number().min(0).max(1).optional(),
    y: z.number().min(0).max(1).optional(),
  }),
  /** free-zone-height: set (null clears) a free zone's height, and lock or unlock it. */
  z.object({
    type: z.literal('zoneHeight'),
    zone: id,
    h: z.number().min(0.5).max(FREE_Y_MAX).nullable().optional(),
    lockH: z.boolean().optional(),
  }),
  /** free-zone-card-positions: set (null clears) a free zone's card positions, and turn snapping to them on or off. */
  z.object({
    type: z.literal('zoneSlots'),
    zone: id,
    slots: z.array(z.object({ x: z.number().min(0).max(1), y: z.number().min(0).max(FREE_Y_MAX) })).max(520).nullable().optional(),
    slotSnap: z.boolean().optional(),
  }),
  /** switch-per-player: make a zone one per player (cards to the actor's copy) or shared (every copy's cards gathered). */
  z.object({
    type: z.literal('zoneSetPerPlayer'),
    zone: id,
    perPlayer: z.boolean(),
    /** The area being edited: where `copies` and `as` apply. */
    area: id.optional(),
    copies: z.string().min(1).max(100).optional(),
    as: z.literal('zones').optional(),
  }),
  z.object({ type: z.literal('zoneRemove'), zone: id, moveTo: id.optional() }),
  /** Place a shared zone at `index` among the shared zones (hand zones keep their slots). */
  /** `slot`: the exact area slot to move (a per-player zone can be in an area more than once). */
  z.object({ type: z.literal('zoneMove'), zone: id, index: z.number().int().min(0), area: id.optional(), slot: z.string().max(200).optional() }),
  /** move-zone-groups: move several slots of `area` together: one place earlier or later, to an index among the rest, or to another area's end. */
  z.object({
    type: z.literal('zonesMove'),
    area: id,
    slots: z.array(z.string().max(200)).min(1).max(100),
    to: z.union([z.object({ step: z.union([z.literal(-1), z.literal(1)]) }), z.object({ index: z.number().int().min(0) }), z.object({ area: id })]),
  }),
  /** zone-library-groups: add a saved group's zones, in order, at the end of `area` (a name already used is numbered). */
  z.object({ type: z.literal('zonesAdd'), area: id, name: z.string().min(1).max(40), zones: z.array(ZoneDefSchema).min(1).max(100) }),
  /** zone-group-edits: an empty copy of each picked slot of `area`, right after it, with the next free numbered name. */
  z.object({ type: z.literal('zonesDuplicate'), area: id, slots: z.array(z.string().max(200)).min(1).max(100) }),
  /**
   * zone-group-edits: change the picked slots' zones together. `set` holds only the settings being changed; `kind` changes
   * every zone's layout (all or nothing); `nameAs` names them "<nameAs> 1…n" in the area's order. `heights`: a free
   * zone's shown height (in card heights) to keep when its height is locked.
   */
  z.object({
    type: z.literal('zonesEdit'),
    area: id,
    slots: z.array(z.string().max(200)).min(2).max(100),
    set: z
      .object({
        color: zoneColor.optional(),
        width: z.enum(WIDTHS).nullable().optional(),
        newRow: z.boolean().optional(),
        compact: z.boolean().optional(),
        overlap: z.boolean().optional(),
        drop: z.enum(['inplace', 'lens']).nullable().optional(),
        snap: z.enum(['off', 'cards', 'grid']).nullable().optional(),
        face: z.enum(['up', 'down']).nullable().optional(),
        lockH: z.boolean().optional(),
        slotSnap: z.boolean().optional(),
      })
      .default({}),
    kind: z.enum(LAYOUTS).optional(),
    nameAs: z.string().min(1).max(36).optional(),
    heights: z.record(z.string().max(100), z.number().min(0.5).max(FREE_Y_MAX)).optional(),
  }),
  /** zone-group-edits: remove the listed zones of `area` that are still empty (never text, counters or a deck's home). */
  z.object({ type: z.literal('zonesRemoveEmpty'), area: id, zones: z.array(id).min(1).max(200) }),
  /** log-rewind: return the table to how it was right after log entry `to` (one of the last 50 states). */
  z.object({ type: z.literal('rewind'), to: z.number().int().min(1) }),
  // --- areas (editing needs the area's lock: areaEdit on)
  z.object({ type: z.literal('areaAdd'), name: z.string().min(1).max(40) }),
  z.object({ type: z.literal('areaUpdate'), area: id, name: z.string().min(1).max(40) }),
  z.object({ type: z.literal('areaRemove'), area: id }),
  z.object({ type: z.literal('areaMove'), area: id, index: z.number().int().min(0) }),
  z.object({ type: z.literal('areaEdit'), area: id, on: z.boolean() }),
  /** Also show an existing zone in another area (for example a counter zone). */
  z.object({ type: z.literal('slotAdd'), area: id, zone: id, copies: z.string().min(1).max(100).optional(), as: z.literal('zones').optional() }),
  /** per-area-zone-views: how an area draws one of its per-player slots: by player, or as ordinary zones. */
  z.object({ type: z.literal('slotShow'), area: id, slot: z.string().max(200), as: z.enum(['players', 'zones']) }),
  /** Stop showing a zone in an area (it must still be in another area). */
  z.object({ type: z.literal('slotRemove'), area: id, zone: id, slot: z.string().max(200).optional() }),
  // --- Show: look at a hand or a zone's face-down cards; everyone is notified, no permission needed
  z.object({ type: z.literal('view'), zone: id }),
  z.object({ type: z.literal('unview'), zone: id.optional() }),
  // --- counters & notes
  z.object({ type: z.literal('counterAdd'), label: z.string().min(1).max(40), value: z.number().int().default(0), zone: id.optional() }),
  z.object({ type: z.literal('counterChange'), counter: id, delta: z.number().int() }),
  z.object({ type: z.literal('counterSet'), counter: id, value: z.number().int(), label: z.string().max(40).optional() }),
  z.object({ type: z.literal('counterRemove'), counter: id }),
  z.object({ type: z.literal('setNotes'), notes: z.string().max(5000) }),
  /** text-zones: change what a text zone says (any seated player). */
  z.object({ type: z.literal('zoneText'), zone: id, text: z.string().max(ZONE_TEXT_MAX + 100) }),
  // --- dice-zones
  /** My whole selection in a dice zone (empty = roll all; null = back to the table default). */
  z.object({ type: z.literal('dicePick'), zone: id, dice: DiceListSchema.nullable() }),
  /** Roll a zone's dice: the given ones, or the picks of the player it is for. `as`: the seat rolled for (missing = me). */
  z.object({ type: z.literal('diceRoll'), zone: id, as: id.optional(), dice: DiceListSchema.optional() }),
  // --- turns
  z.object({ type: z.literal('setMode'), mode: z.enum(['realtime', 'turn']), active: id.optional() }),
  z.object({ type: z.literal('endTurn') }),
  z.object({ type: z.literal('reverse') }),
  // marker-placement: where markers sit on a deck's cards, for the whole table (null = back to the corner)
  z.object({
    type: z.literal('markerSpot'),
    deck: z.string().max(64),
    spot: z.object({ x: z.number().min(0).max(1), y: z.number().min(0).max(1) }).nullable(),
  }),
  z.object({ type: z.literal('skip') }),
  z.object({ type: z.literal('setActive'), seat: id }),
  // --- undo
  z.object({ type: z.literal('undo') }),
  // --- host / seating
  z.object({ type: z.literal('setHost'), playerId: id }),
  z.object({
    type: z.literal('settings'),
    name: z.string().min(1).max(60).optional(),
    seatLimit: z.number().int().min(1).max(12).nullable().optional(),
    visibility: z.enum(['public', 'private']).optional(),
    spectatorsAllowed: z.boolean().optional(),
    openHands: z.boolean().optional(),
    playersMaySwitchMode: z.boolean().optional(),
    idleDays: z.number().int().min(MIN_IDLE_DAYS).max(MAX_IDLE_DAYS).optional(),
    locked: z.boolean().optional(),
    handView: z.enum(HAND_VIEWS).optional(),
    drawCount: z.number().int().min(1).max(20).optional(),
    turnRule: z.enum(['strict', 'relaxed']).optional(),
  }),
  z.object({ type: z.literal('moveSeat'), seat: id, toIndex: z.number().int().min(0) }),
  z.object({ type: z.literal('resolveVacated'), seat: id, returnTo: z.union([z.literal('keep'), id]) }),
  z.object({ type: z.literal('clearSeat'), seat: id, to: id }),
  z.object({ type: z.literal('reset') }),
  z.object({ type: z.literal('unloadDeck'), deck: id }),
]);
export type Action = z.infer<typeof ActionSchema>;
export type ActionType = Action['type'];

/** Actions only the server issues (seating changes, deck loading); never accepted from clients. */
export type SystemAction =
  | { type: 'seatJoin'; player: Participant; seatId?: string; guest?: boolean }
  | { type: 'spectate'; player: Participant }
  | { type: 'seatLeave'; playerId: string; reason: 'left' | 'kicked' | 'expired' }
  | { type: 'loadDeck'; deck: z.infer<typeof TableDeckSchema>; zone?: string }
  | { type: 'reloadDeck'; deckId: string; deck: z.infer<typeof TableDeckSchema> }
  /** private-cards: a seated player brings their private deck: into the setup's pile for them, else the "Private" area and their own pile */
  | { type: 'pullPrivate'; deck: z.infer<typeof TableDeckSchema> }
  /** private-cards: the owner changed their private deck: definitions in place, new cards home, deleted ones gone */
  | { type: 'deckDefs'; deck: string; defs: CardDef[]; versionId: string }
  | { type: 'autoHost'; playerId: string }
  | { type: 'autoPass' }
  /** request-hand-view: the asker stopped viewing that table, so their pending asks end (except the seat now viewed). */
  | { type: 'seeDrop'; from: string; except?: string }
  /** request-expiry: a see request went unanswered for REQUEST_TTL_MS. */
  | { type: 'requestExpire'; id: string }
  | { type: 'passwordChanged'; hasPassword: boolean }
  | { type: 'renamePlayer'; playerId: string; name: string; color: string }
  /** table-setups: replace zones, cards and counters with an expanded setup (built by the server). */
  | {
      type: 'applySetup';
      /** `slots`: the source deck used for each slot, so Play again can reuse the host's choices. */
      setup: { id: string; versionId: string; name: string; slots?: Record<string, string> };
      decks: { slot: string; deck: z.infer<typeof TableDeckSchema> }[];
      plan: Plan;
    };

export type AnyAction = Action | SystemAction;

/** Card actions that the take-from-hand / turn gates and undo apply to. */
export const UNDOABLE: ReadonlySet<string> = new Set([
  'applySetup',
  'markerSpot',
  'zoneHeight',
  'zoneSlots',
  'move',
  'flip',
  'flipZone',
  'rotate',
  'rotateZone',
  'reverseCards',
  'reverseZone',
  'arrangeCards',
  'layerCards',
  'shuffle',
  'cut',
  'draw',
  'deal',
  'show',
  'unshow',
  'peek',
  'unpeek',
  'gather',
  'counterAdd',
  'counterChange',
  'counterSet',
  'counterRemove',
  'setNotes',
  // move-zone-groups: moving several zones together is one Undo step
  'zonesMove',
  // zone-group-edits: each is one Undo step
  'zonesDuplicate',
  'zonesEdit',
  'zonesRemoveEmpty',
  // zone-library-groups
  'zonesAdd',
]);
