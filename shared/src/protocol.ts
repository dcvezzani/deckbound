import { z } from 'zod';
import type { DicePicks, DiceRoll, DiceSet } from './dice.js';
import { ActionSchema, type Area, type ZoneViewing, type Counter, type LogEntry, type Participant, type TableMode, type TableSettings, type ZoneKind, type ZoneLayout, type ZoneWidth } from './table.js';
import type { CardDef } from './cards.js';

export const MAX_MESSAGE_BYTES = 64 * 1024;
export const CHAT_MAX_CHARS = 500;
export const CHAT_HISTORY = 100;
export const RECONNECT_GRACE_MS = 120_000;
export const DISCONNECTED_MARK_MS = 5_000;
export const EMPTY_TABLE_TTL_MS = 30 * 60_000;

export const PlayerColorSchema = z.string().regex(/^#[0-9a-fA-F]{6}$/);
export const DisplayNameSchema = z
  .string()
  .transform((s) => s.trim())
  .pipe(z.string().min(1).max(24));

// ---------------------------------------------------------------------------
// Views (server → client, already filtered for the recipient)
// ---------------------------------------------------------------------------

export interface CardView {
  /** Opaque per-viewer handle. */
  h: string;
  faceUp: boolean;
  /** out-of-turn-play: the seat that last moved the card into its zone (never for cards in a hand). Public. */
  by?: string;
  /** card-rotation: steps of 45° clockwise (1..7); absent = upright. Public: sent for every card the viewer sees, hidden ones too. */
  rot?: number;
  /** Back image for this card (card-specific or deck default); undefined = generated back. */
  back?: string;
  /** True when the viewer can see the face. Identity fields are present only then. */
  known: boolean;
  deck?: string;
  def?: string;
  copyNo?: number;
  copyOf?: number;
  /** For the holder/shower: players the card is shown to ('*' = everyone). */
  shownTo?: string[];
  /** For a recipient: who is showing it. */
  shownBy?: string;
  /** Viewer is privately peeking at it. */
  peeked?: boolean;
  /** table-overview: every participant can see this card's face (face-up outside a hand, or shown to everyone). Absent otherwise; never set for a card only the viewer can see. */
  public?: boolean;
  x?: number;
  y?: number;
}

export interface ZoneView {
  id: string;
  name: string;
  kind: ZoneKind;
  seatId: string | null;
  layout: ZoneLayout;
  color: string;
  x: number;
  y: number;
  width: ZoneWidth;
  newRow: boolean;
  /** compact-zones-by-player: small cards. */
  compact: boolean;
  /** overlapping-columns: overlaps its overlapping neighbouring columns. */
  overlap: boolean;
  /** in-place-drop: Drop spot; 'default' follows each player's own default. */
  drop: 'default' | 'inplace' | 'lens';
  /** free-zone-arrange: Snap; 'default' follows each player's own switches. */
  snap: 'default' | 'off' | 'cards' | 'grid';
  /** zone-arrival-face: Face on arrival. */
  face: 'default' | 'up' | 'down';
  /** free-zone-height: the set height (190px units), or null to fit its cards. */
  h?: number | null;
  /** free-zone-height: locked at `h`. */
  lockH?: boolean;
  /** free-zone-card-positions: where cards belong, in order, and whether carried cards snap to them. */
  slots?: { x: number; y: number }[];
  slotSnap?: boolean;
  /** Per-player zones: the definition every seat's copy shares. */
  group?: string;
  /** text-zones: what a text zone says (public). */
  text?: string;
  /** dice-zones: the dice and table default, what they read, and the last roll (public). */
  dice?: DiceSet;
  diceValues?: Record<string, number>;
  lastRoll?: DiceRoll;
  cards: CardView[];
}

export interface SeatView {
  id: string;
  index: number;
  playerId: string | null;
  name: string;
  color: string;
  connected: boolean;
  /** Disconnected for longer than the 5 s grace before marking. */
  disconnected: boolean;
  /** pass-and-play: a guest on the host's phone. */
  guest: boolean;
  /** pass-and-play: the player whose phone guests are playing on (their seat shows as on a shared phone, not disconnected). */
  phoneHost: boolean;
  handCount: number;
  /** Card count of each of the seat's per-player zones, in board order. */
  zoneCounts: { zone: string; name: string; count: number }[];
}

export interface TableDeckView {
  id: string;
  sourceDeckId: string | null;
  versionId: string | null;
  name: string;
  backImageId?: string;
  defs: CardDef[];
  homeZoneId: string;
  /** Host-only hint: the source deck has a newer saved version. */
  newerVersion?: boolean;
  /** private-cards: a player's private deck (its cards show "<owner> n/N") */
  private?: boolean;
  ownerId?: string;
  ownerName?: string;
  /** marker-placement: where player markers sit on this deck's cards; absent = top-left */
  markerSpot?: { x: number; y: number };
}

export interface LogView {
  id: number;
  at: number;
  actor: string | null;
  text: string;
  kind: LogEntry['kind'];
  cardAction?: boolean;
  /** hands-while-viewing: show this entry to everyone as a prominent notice. */
  announce?: true;
  /** log-turn-markers: cards this play moved from the actor's hand. */
  played?: number;
  /** log-moved-tag: cards a move entry (not a play) moved. */
  moved?: number;
  /** free-zone-group-tools: replaces the entry with this id. */
  replaces?: number;
}

/** player-views: a participant viewing another seat's table. */
export interface ViewerPresence {
  playerId: string;
  seat: string;
}

export interface RequestView {
  id: string;
  from: string;
  fromName: string;
  seatId: string;
  count: number;
  to: string;
  /** Name of the per-player zone the cards are in; missing = the hand. */
  zoneName?: string;
  /** 'see' (request-hand-view): a whole hand shown to the asker. */
  kind: 'see';
  /** 'incoming' = someone asks to see my hand. */
  dir: 'incoming' | 'outgoing';
  /** request-expiry: milliseconds until the request lapses, by the server's clock. */
  msLeft: number;
}

export interface TableView {
  id: string;
  version: number;
  settings: TableSettings;
  mode: TableMode;
  turn: { active: string | null; direction: 1 | -1 };
  hostId: string;
  seats: SeatView[];
  spectators: Participant[];
  zones: ZoneView[];
  decks: TableDeckView[];
  counters: Counter[];
  notes: string;
  log: LogView[];
  requests: RequestView[];
  vacated: { seatId: string; playerName: string }[];
  /** player-views: who is looking at which seat's table (live, never saved). */
  viewers: ViewerPresence[];
  me: { playerId: string; seatId: string | null; isHost: boolean; spectator: boolean };
  canUndo: boolean;
  /** Milliseconds left in the undo window for my last action (approximate). */
  undoMsLeft: number;
  /** log-rewind: log ids of the kept table states, oldest first; the last is now, the others can be gone back to. */
  rewindIds: number[];
  /** The setup last applied here (table-setups: Play again); null when none. */
  lastSetup: { id: string; versionId: string; name: string; slots?: Record<string, string> } | null;
  /** Areas in tab order; slots are shared zone ids or per-player group ids. */
  areas: Area[];
  /** area id -> player editing it. */
  areaLocks: Record<string, string>;
  /** Show: who is privately looking at which zone. Everyone gets the full list. */
  views: ZoneViewing[];
  /** dice-zones: every player's own dice selections, by zone (or per-player group) and player. */
  dicePicks: DicePicks;
}

export type AnimView =
  | { kind: 'move' | 'deal'; actor: string | null; items: { from: string; to: string; fromH?: string; toH: string }[] }
  | { kind: 'flip'; actor: string | null; handles: string[] }
  | { kind: 'shuffle'; actor: string | null; zone: string }
  | { kind: 'roll'; actor: string | null; zone: string; dice: string[] };

export interface TablePatch {
  version: number;
  zones?: ZoneView[];
  zoneOrder?: string[];
  meta?: Partial<Omit<TableView, 'zones' | 'log' | 'version'>>;
  log?: LogView[];
  anims?: AnimView[];
  /** more-menu-stays-open: old handle to new, for cards the viewer just flipped, rotated or reversed out of their sight */
  renamed?: Record<string, string>;
}

/** card-flight-looks: how flying cards look on a player's own screen. */
export const FlightLookSchema = z.enum(['landing', 'flip']);
export type FlightLook = z.infer<typeof FlightLookSchema>;

export interface PlayerPublic {
  id: string;
  name: string;
  /** Short suffix disambiguating colliding names, e.g. "#2". */
  suffix: string;
  color: string;
  status: 'lobby' | 'table' | 'offline';
  tableId?: string;
  tableName?: string;
}

export interface TableSummary {
  id: string;
  name: string;
  hostName: string;
  seated: number;
  seatLimit: number | null;
  mode: TableMode;
  decks: string[];
  locked: boolean;
  visibility: 'public' | 'private';
  hasPassword: boolean;
  spectatorsAllowed: boolean;
  spectators: number;
}

export interface ChatMessage {
  id: number;
  channel: string;
  at: number;
  playerId: string | null;
  name: string;
  color: string;
  text: string;
  system?: boolean;
  cardAction?: boolean;
  /** player-reactions: a preset reaction (live messages only; history has no flag). */
  reaction?: ReactionId;
}

/** player-reactions: the preset reactions a seated player can send from their hand header. */
export const REACTIONS = [
  { id: 'won', emoji: '\u{1F3C6}', text: 'I won!' },
  { id: 'gg', emoji: '\u{1F91D}', text: 'Good game' },
  { id: 'wow', emoji: '\u{1F62E}', text: 'Wow! Great play' },
  { id: 'badluck', emoji: '\u{1F629}', text: 'Terrible luck' },
  { id: 'nice', emoji: '\u{1F44F}', text: 'Nice' },
  { id: 'haha', emoji: '\u{1F602}', text: 'Haha' },
  { id: 'oops', emoji: '\u{1F605}', text: 'Oops' },
  { id: 'close', emoji: '\u{1F62C}', text: 'Close one!' },
  { id: 'yourturn', emoji: '\u{1F449}', text: 'Your turn!' },
  { id: 'onesec', emoji: '\u{23F3}', text: 'One sec\u2026' },
  { id: 'thanks', emoji: '\u{1F64F}', text: 'Thanks' },
  { id: 'rematch', emoji: '\u{1F501}', text: 'Rematch?' },
] as const;
export type ReactionId = (typeof REACTIONS)[number]['id'];
export const reactionById = (id: string) => REACTIONS.find((r) => r.id === id);

// ---------------------------------------------------------------------------
// Client → server messages
// ---------------------------------------------------------------------------

const rid = z.number().int().nonnegative().optional();
const tableId = z.string().min(1).max(64);

export const ClientMessageSchema = z.discriminatedUnion('t', [
  z.object({ t: z.literal('hello'), rid, token: z.string().min(16).max(128) }),
  z.object({ t: z.literal('ping'), rid }),
  z.object({
    t: z.literal('table.create'),
    rid,
    name: z.string().trim().min(1).max(60),
    seatLimit: z.number().int().min(1).max(12).nullable().optional(),
    visibility: z.enum(['public', 'private']).default('public'),
    password: z.string().max(100).optional(),
    spectatorsAllowed: z.boolean().default(true),
    deckId: z.string().max(64).optional(),
    shareToken: z.string().max(64).optional(),
    layout: z.enum(['standard', 'blank']).default('standard'),
    /** table-setups: apply this setup right after creating the table. */
    setupId: z.string().max(64).optional(),
    slots: z.record(z.string().max(40), z.string().max(64)).optional(),
  }),
  z.object({
    t: z.literal('table.join'),
    rid,
    tableId,
    password: z.string().max(100).optional(),
    seatId: z.string().max(64).optional(),
    spectate: z.boolean().optional(),
  }),
  z.object({ t: z.literal('table.leave'), rid, tableId }),
  z.object({ t: z.literal('table.snapshot'), rid, tableId }),
  z.object({ t: z.literal('table.intent'), rid, tableId, seq: z.number().int().nonnegative(), action: ActionSchema }),
  z.object({
    t: z.literal('table.drag'),
    tableId,
    handles: z.array(z.string().max(64)).max(600),
    x: z.number(),
    y: z.number(),
    end: z.boolean().optional(),
  }),
  /** point-out: show everyone some cards (up to 52) or a zone; never stored. */
  z.object({
    t: z.literal('table.point'),
    rid,
    tableId,
    cards: z.array(z.string().max(64)).min(1).max(52).optional(),
    zone: z.string().max(64).optional(),
  }),
  /** player-views: which seat's table I'm looking at (null = my own); live presence only. */
  z.object({ t: z.literal('table.view'), tableId, seat: z.string().max(64).nullable() }),
  z.object({ t: z.literal('table.kick'), rid, tableId, playerId: z.string().max(64), withPrivate: z.boolean().optional() }),
  z.object({ t: z.literal('table.password'), rid, tableId, password: z.string().max(100).nullable() }),
  z.object({ t: z.literal('table.close'), rid, tableId }),
  z.object({
    t: z.literal('table.loadDeck'),
    rid,
    tableId,
    deckId: z.string().max(64),
    shareToken: z.string().max(64).optional(),
  }),
  z.object({ t: z.literal('table.reloadDeck'), rid, tableId, tableDeckId: z.string().max(64) }),
  /** private-cards: a seated player pulls their private deck onto the table */
  z.object({ t: z.literal('table.pullPrivate'), rid, tableId }),
  z.object({
    t: z.literal('table.applySetup'),
    rid,
    tableId,
    setupId: z.string().max(64),
    /** setup-sharing: needed for a link-shared setup the host reached through its link. */
    shareToken: z.string().max(64).optional(),
    slots: z.record(z.string().max(40), z.string().max(64)).optional(),
  }),
  z.object({ t: z.literal('chat.send'), rid, channel: z.string().max(80), text: z.string().max(2000) }),
  z.object({
    t: z.literal('chat.react'),
    rid,
    tableId,
    reaction: z.enum(REACTIONS.map((r) => r.id) as [ReactionId, ...ReactionId[]]),
  }),
  z.object({ t: z.literal('chat.mute'), rid, playerId: z.string().max(64), muted: z.boolean() }),
  z.object({
    t: z.literal('chat.roomMute'),
    rid,
    tableId,
    playerId: z.string().max(64),
    muted: z.boolean(),
  }),
  z.object({ t: z.literal('profile'), rid, name: DisplayNameSchema, color: PlayerColorSchema, flightLook: FlightLookSchema.optional() }),
]);
export type ClientMessage = z.infer<typeof ClientMessageSchema>;

// ---------------------------------------------------------------------------
// Server → client messages
// ---------------------------------------------------------------------------

export type ServerMessage =
  | { t: 'welcome'; player: PlayerPublic; serverTime: number }
  | { t: 'reply'; rid: number; ok: true; data?: any }
  | { t: 'reply'; rid: number; ok: false; code: string; error: string }
  | { t: 'error'; code: string; error: string }
  | { t: 'pong' }
  | { t: 'lobby'; players: PlayerPublic[]; tables: TableSummary[] }
  | { t: 'table.snapshot'; table: TableView }
  | { t: 'table.patch'; tableId: string; patch: TablePatch }
  | { t: 'table.ack'; tableId: string; seq: number; ok: boolean; code?: string; error?: string; notice?: string }
  | { t: 'table.drag'; tableId: string; playerId: string; color: string; handles: string[]; x: number; y: number; end?: boolean }
  | { t: 'table.point'; tableId: string; playerId: string; color: string; handles: string[]; zone?: string; hand?: string }
  | { t: 'table.viewers'; tableId: string; viewers: ViewerPresence[] }
  | { t: 'table.notice'; tableId: string; text: string }
  | { t: 'table.left'; tableId: string; reason: 'left' | 'kicked' | 'closed' | 'expired' }
  | { t: 'chat.history'; channel: string; messages: ChatMessage[] }
  | { t: 'chat.msg'; message: ChatMessage }
  | { t: 'chat.muted'; muted: string[] }
  | { t: 'session.replaced' }
  | { t: 'notice'; text: string };

export function tableChannel(tableId: string) {
  return `table:${tableId}`;
}
