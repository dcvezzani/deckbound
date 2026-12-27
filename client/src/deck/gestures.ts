/**
 * Deckbound's one gesture vocabulary, at window level:
 * - tap a card: select it (a pile: open its actions); hold still or slide along a row: scrub with the loupe;
 *   once a card in the zone is selected, a scrub from a selected card paints more in; one from an unselected card erases.
 * - pull a card up (or move it in a pile, column or free zone): drag it, with the selection.
 * - while dragging: hold over a target to open it (zone -> lens, top corner -> area map, area -> that area),
 *   hold near the top or bottom edge to scroll, release to drop.
 * - tap a player chip: see their side of the table; hold it: turns.
 * - swipe the empty board sideways: change areas.
 */
import { FREE_Y_MAX, type Action, type TableView, type ZoneView } from '@vct/shared';
import { useTable } from '../store/table';
import { useHand } from './handView';
import { markDropped } from './anims';
import { selHas, selIn, toggleSel, useDeck, type Sel } from './store';
import {
  columnAt,
  COLUMN_LINE,
  columnScrubs,
  displayToPileIndex,
  dragSet,
  fisheyeScale,
  loupePlacement,
  landingFace,
  caretAt,
  caretIndex,
  type Span,
} from './handling';
import { dropMode, getDropMode } from '../lib/dropPrefs';
import { getSnapPrefs, snapFor } from '../lib/snapPrefs';
import { BASE_H, block, cascade, leadSpot, nearestSlot, slotSpots, snap } from './freeLayout';

export const HOLD_MS = 500;
/** card-full-view: pressing and holding still on a card opens it in full view. */
const FULL_VIEW_MS = 500;
const SLOP = 8;
const PULL = 45;

const vibrate = () => {
  try {
    navigator.vibrate?.(10);
  } catch {
    /* unsupported */
  }
};

const view = () => useTable.getState().view;
const zoneById = (v: TableView, id: string) => v.zones.find((z) => z.id === id);
const pileOpen = (z: ZoneView) => z.layout === 'pile' && useDeck.getState().openPile === z.id;
/** Rows scrub sideways and are pulled up to drag: spreads, hands and a pile's open fan. */
const isRow = (z: ZoneView) => z.layout === 'spread' || z.kind === 'hand' || pileOpen(z);
/** Any seated player may pick cards up, including from another player's hand (take-cards-without-asking). */
const canHandle = (v: TableView, _z: ZoneView) => !v.me.spectator;

type Press =
  | {
      kind: 'card';
      h: string;
      cur: string;
      zone: string;
      x0: number;
      y0: number;
      mode: 'pending' | 'scrub' | 'drag';
      timer: number;
      /** paint-from-selection: from a selected card a stroke adds the cards it passes; from an unselected one it erases. */
      paint: 'add' | 'erase' | null;
      last: string | null;
      /** columns: the card a sideways pull drags from (the run starts here) */
      anchor: string;
    }
  | { kind: 'pile'; zone: string }
  | { kind: 'chip'; seat: string; x0: number; y0: number; timer: number }
  | { kind: 'swipe'; x0: number; y0: number }
  | {
      /** overlapping-columns: a scrub of an overlapped group from a header or a spot without a card (look only) */
      kind: 'og';
      /** pressed on a header (scrubs whichever way it starts); elsewhere a vertical start scrolls the board instead */
      head: boolean;
      /** point-out-columns: the column whose header was pressed */
      hz: string | null;
      cols: HTMLElement[];
      lefts: number[];
      /** where the cards start (below the header strip) */
      cardsTop: number;
      x0: number;
      y0: number;
      started: boolean;
      /** pick: along the headers, choosing a column (it rises above its neighbours, not magnified); col: down one column's cards */
      mode: 'pick' | 'col';
      /** where the current column was picked or entered */
      ax: number;
      ay: number;
      zone: string | null;
      h: string | null;
    };

let press: Press | null = null;
let holdTimer = 0;
let lensIdx = 0;
/** Where the lens opened: its marker stays at the default spot (the row's right end) until the finger moves away. */
let lensHold: { x: number } | null = null;
const LENS_HOLD_PX = 8;
/** in-place-drop: where the caret appeared (it stays at the default spot until the finger moves away) and whether it raised an overlapped column. */
let placeHold: { x: number; y: number } | null = null;
let scrolling = 0;
let raf = 0;

export const DOUBLE_TAP_MS = 300;

export interface Tap {
  h: string;
  t: number;
  x: number;
  y: number;
}

/** A second tap on the same card, soon and close enough to the first, is a double tap (card info). */
export function isDoubleTap(prev: Tap | null, next: Tap): boolean {
  return (
    !!prev &&
    prev.h === next.h &&
    next.t - prev.t <= DOUBLE_TAP_MS &&
    Math.hypot(next.x - prev.x, next.y - prev.y) <= 24
  );
}

let lastTap: (Tap & { sel: Sel }) | null = null;
let pileTimer = 0;

export interface GestureHooks {
  onPile(zone: string): void;
  onInfo(h: string): void;
  onChipTap(seat: string): void;
  onChipHold(seat: string): void;
  onSwipe(dir: 1 | -1): void;
}

export function installGestures(hooks: GestureHooks): () => void {
  // zone-arrival-face: only the finger that pressed moves and ends a press (a second finger can tap Turn over)
  let pointer: number | null = null;
  const down = (e: PointerEvent) => {
    if (e.button > 0 || useDeck.getState().drag || useDeck.getState().sheet) return;
    pointer = e.pointerId;
    const t = e.target as Element | null;
    if (!t || t.closest('.overlay, .dk-map, .sheet, .dk-drawer, .dk-fullview')) return;
    const v = view();
    if (!v) return;
    // a pile's open fan folds back on a press anywhere outside it (the selection toolbar keeps it open)
    const open = useDeck.getState().openPile;
    if (open && !t.closest(`[data-z="${CSS.escape(open)}"], [data-zh="${CSS.escape(open)}"], .dk-selbar`))
      closePile();
    // the telescoping focus stays until a press outside its zone
    const focus = useDeck.getState().focus;
    if (
      focus &&
      !t.closest(`[data-z="${CSS.escape(focus.zone)}"], [data-zh="${CSS.escape(focus.zone)}"], .dk-selbar`)
    ) {
      useDeck.setState({ focus: null });
      clearFisheye();
    }
    // overlapping-columns: a column left on top after a scrub of its group stays there until a press outside it
    const front = useDeck.getState().ogFront;
    if (front && !t.closest(`[data-z="${CSS.escape(front)}"], [data-zh="${CSS.escape(front)}"], .dk-selbar`))
      useDeck.setState({ ogFront: null });
    const chip = t.closest<HTMLElement>('[data-chip]');
    if (chip) {
      const seat = chip.dataset.chip!;
      const timer = window.setTimeout(() => {
        if (press?.kind === 'chip' && press.seat === seat) {
          press = null;
          vibrate();
          hooks.onChipHold(seat);
        }
      }, HOLD_MS);
      press = { kind: 'chip', seat, x0: e.clientX, y0: e.clientY, timer };
      return;
    }
    // move-zone-groups: while editing, a zone's header is tapped to pick it (a plain click)
    if (t.closest('[data-zpick]')) return;
    const cardEl = t.closest<HTMLElement>('[data-h]');
    const zoneEl = t.closest<HTMLElement>('[data-z]');
    if (cardEl && zoneEl && !t.closest('button')) {
      e.preventDefault();
      const p: Press = {
        kind: 'card',
        h: cardEl.dataset.h!,
        cur: cardEl.dataset.h!,
        zone: zoneEl.dataset.z!,
        x0: e.clientX,
        y0: e.clientY,
        mode: 'pending',
        timer: 0,
        paint: null,
        last: null,
        anchor: cardEl.dataset.h!,
      };
      // card-full-view: holding still (sliding first scrubs instead) opens the card in full view
      p.timer = window.setTimeout(() => {
        if (press === p && p.mode === 'pending') {
          press = null;
          vibrate();
          hooks.onInfo(p.h);
        }
      }, FULL_VIEW_MS);
      press = p;
      return;
    }
    const group = t.closest<HTMLElement>('.dk-overlap');
    if (group && !t.closest('button, input')) {
      e.preventDefault();
      const cols = [...group.querySelectorAll<HTMLElement>(':scope > .dk-ocol')];
      const head = group.querySelector<HTMLElement>('.dk-ohead');
      press = {
        kind: 'og',
        head: !!t.closest('.dk-ohead'),
        hz: t.closest<HTMLElement>('.dk-ohead')?.dataset.zh ?? null,
        cols,
        lefts: cols.map((c) => c.getBoundingClientRect().left),
        cardsTop: cols[0]?.getBoundingClientRect().top ?? head?.getBoundingClientRect().bottom ?? 0,
        x0: e.clientX,
        y0: e.clientY,
        started: false,
        mode: 'pick',
        ax: e.clientX,
        ay: e.clientY,
        zone: null,
        h: null,
      };
      return;
    }
    if (zoneEl && !t.closest('button, input') && zoneById(v, zoneEl.dataset.z!)?.layout === 'pile') {
      press = { kind: 'pile', zone: zoneEl.dataset.z! };
      return;
    }
    if (t.closest('.dk-board') && !t.closest('button, input, textarea'))
      press = { kind: 'swipe', x0: e.clientX, y0: e.clientY };
  };

  const move = (e: PointerEvent) => {
    const p = press;
    if (!p || (pointer !== null && e.pointerId !== pointer)) return;
    const x = e.clientX;
    const y = e.clientY;
    if (p.kind === 'chip') {
      if (Math.hypot(x - p.x0, y - p.y0) > 10) {
        clearTimeout(p.timer);
        press = null;
      }
      return;
    }
    if (p.kind === 'og') {
      if (!p.started) {
        if (Math.hypot(x - p.x0, y - p.y0) < SLOP) return;
        if (!p.head && Math.abs(y - p.y0) > Math.abs(x - p.x0)) {
          press = null;
          return;
        }
        p.started = true;
        // a column resting in front steps back; the column picked next rises instead
        clearFisheye();
        const g = p.cols[0]?.parentElement;
        useDeck.setState({
          focus: null,
          ...(g ? { loupeBox: loupePlacement(g.getBoundingClientRect(), window.innerHeight) } : {}),
        });
      }
      ogScrubAt(p, x, y);
      return;
    }
    if (p.kind !== 'card') return;
    const v = view();
    const z = v && zoneById(v, p.zone);
    if (!v || !z) return;
    const dx = x - p.x0;
    const dy = y - p.y0;
    if (p.mode === 'pending') {
      if (Math.hypot(dx, dy) < SLOP) return;
      clearTimeout(p.timer);
      const along = Math.abs(dx) > Math.abs(dy);
      if (isRow(z) && along) {
        p.mode = 'scrub';
        startScrub(p);
      } else if (z.layout === 'column' && columnScrubs(dx, dy)) {
        // columns scrub up and down, and are pulled sideways to drag
        p.mode = 'scrub';
        startScrub(p);
      } else if (z.layout === 'pile' && along) {
        // sliding along a pile fans it out in place, and the fan stays open
        useDeck.setState({ openPile: z.id, openPileAt: { x: p.x0, y: p.y0 } });
        p.mode = 'scrub';
        startScrub(p);
      } else if (canHandle(v, z)) startDrag(p, x, y);
      else {
        press = null;
        return;
      }
    }
    if (p.mode === 'scrub') {
      const pulled = z.layout === 'column' ? Math.abs(x - p.x0) > PULL : p.y0 - y > PULL;
      if (pulled && canHandle(v, z)) {
        useDeck.setState({ loupe: null });
        clearFisheye();
        // a column's run starts at the card scrubbed to before the finger left the column's line,
        // not wherever a slanting pull has drifted to
        if (z.layout === 'column') p.cur = p.anchor;
        startDrag(p, x, y);
      } else {
        scrubAt(p, x, y);
        if (z.layout === 'column' && Math.abs(x - p.x0) <= COLUMN_LINE) p.anchor = p.cur;
      }
    }
    if (p.mode === 'drag') dragMove(x, y);
  };

  const up = (e: PointerEvent, cancel = false) => {
    if (press && pointer !== null && e.pointerId !== pointer) return;
    const p = press;
    press = null;
    if (!p) return;
    if (p.kind === 'chip') {
      clearTimeout(p.timer);
      if (!cancel) hooks.onChipTap(p.seat);
      return;
    }
    if (p.kind === 'pile') {
      if (!cancel) hooks.onPile(p.zone);
      return;
    }
    if (p.kind === 'og') {
      if (!p.started) {
        if (!cancel && p.hz) ogHeadTap(p.hz);
        return;
      }
      useDeck.setState({ loupe: null, ogPick: null, ogFront: null });
      if (cancel || !p.zone) {
        clearFisheye();
        return;
      }
      const col = ogCol(p, p.zone);
      const colEl = col?.querySelector<HTMLElement>('.dk-col');
      if (p.mode === 'col' && e.clientY >= p.cardsTop && colEl && p.h && fishZone === colEl) {
        // lifted down a column: it rests in front on that card, magnified, as a column scrub does
        const r = colEl.getBoundingClientRect();
        useDeck.setState({ focus: { zone: p.zone, h: p.h, x: e.clientX - r.left, y: e.clientY - r.top } });
        return;
      }
      // lifted over the headers or empty space (however the scrub went before): the column stays on top of both
      // neighbours, not magnified (magnifying is for scrubbing cards), until a press outside it
      clearFisheye();
      useDeck.setState({ ogFront: p.zone, focus: null });
      return;
    }
    if (p.kind === 'swipe') {
      const dx = e.clientX - p.x0;
      const dy = e.clientY - p.y0;
      if (!cancel && Math.abs(dx) > 70 && Math.abs(dy) < 50) hooks.onSwipe(dx < 0 ? 1 : -1);
      return;
    }
    clearTimeout(p.timer);
    if (p.mode === 'pending') {
      // hands-dock: a tap in the narrow hand pane only widens it (the pane's own click does that)
      if (narrowPane(p.zone)) return;
      if (!cancel) tapCard(p.h, p.zone, hooks, { h: p.h, t: performance.now(), x: e.clientX, y: e.clientY });
      return;
    }
    if (p.mode === 'scrub') {
      useDeck.setState({ loupe: null, ogFront: null });
      if (cancel || !focusOnLift(p, e.clientX, e.clientY)) clearFisheye();
      return;
    }
    // the target under the finger where it lifted: Safari can send the last move before the finger reached it
    if (!cancel && Number.isFinite(e.clientX) && (e.clientX || e.clientY)) dragMove(e.clientX, e.clientY);
    void endDrag(!cancel);
  };

  // card-info: right-click a card (mouse) opens its info instead of the browser menu
  const onContext = (e: MouseEvent) => {
    const t = e.target as Element | null;
    const card = t?.closest<HTMLElement>('.dk [data-h]');
    if (!card || t?.closest('.overlay, .dk-map, .dk-drawer')) return;
    e.preventDefault();
    press = null;
    hooks.onInfo(card.dataset.h!);
  };
  const onUp = (e: PointerEvent) => up(e);
  // zone-arrival-face: F turns the carried cards over (with a keyboard)
  const onKey = (e: KeyboardEvent) => {
    if ((e.key === 'f' || e.key === 'F') && useDeck.getState().drag) {
      e.preventDefault();
      turnCarried();
    }
  };
  document.addEventListener('keydown', onKey);
  const onCancel = (e: PointerEvent) => up(e, true);
  document.addEventListener('pointerdown', down);
  document.addEventListener('pointermove', move, { passive: false });
  document.addEventListener('pointerup', onUp);
  document.addEventListener('pointercancel', onCancel);
  document.addEventListener('contextmenu', onContext);
  return () => {
    document.removeEventListener('keydown', onKey);
    document.removeEventListener('contextmenu', onContext);
    clearTimeout(pileTimer);
    document.removeEventListener('pointerdown', down);
    document.removeEventListener('pointermove', move);
    document.removeEventListener('pointerup', onUp);
    document.removeEventListener('pointercancel', onCancel);
    press = null;
    cancelAnimationFrame(raf);
  };
}

// ---------------------------------------------------------------------------
// Tap and scrub
// ---------------------------------------------------------------------------

function tapCard(h: string, zoneId: string, hooks: GestureHooks, tap: Tap) {
  const v = view();
  const z = v && zoneById(v, zoneId);
  if (!v || !z) return;
  const st = useDeck.getState();
  // card-info: a double tap restores the selection as it was before the first tap and opens the card's info
  // pile-and-spread-selection: a double tap flips (a pile's top card, or the tapped card where the player may),
  // and leaves the selection as it was before the first tap
  if (isDoubleTap(lastTap, tap)) {
    clearTimeout(pileTimer);
    useDeck.setState({ sel: lastTap!.sel });
    lastTap = null;
    const target = z.layout === 'pile' && !pileOpen(z) ? z.cards[0]?.h : h;
    const mayFlip = !v.me.spectator && (z.kind === 'shared' || z.seatId === v.me.seatId);
    if (target && mayFlip) void useTable.getState().send({ type: 'flip', cards: [target] });
    return;
  }
  lastTap = { ...tap, sel: st.sel };
  if (z.layout === 'pile' && !pileOpen(z)) {
    // wait a moment so a second tap can open the top card's info instead of the pile's actions
    clearTimeout(pileTimer);
    pileTimer = window.setTimeout(() => hooks.onPile(zoneId), DOUBLE_TAP_MS);
    return;
  }
  toggleCard(zoneId, h);
}

/** Whether the player may select cards in `zoneId` (spectators cannot handle cards). */
export function canSelect(zoneId: string): boolean {
  const v = view();
  const z = v && zoneById(v, zoneId);
  return !!v && !!z && canHandle(v, z);
}

/**
 * Adds a card to the selection or takes it out (the table's tap and full view share it): a card from another zone
 * joins the selection (multi-zone-selection), and a new selection starts with Paint on.
 */
export function toggleCard(zoneId: string, h: string) {
  if (!canSelect(zoneId)) return;
  const st = useDeck.getState();
  useDeck.setState({
    sel: toggleSel(st.sel, zoneId, h),
    ...(st.sel.items.length ? {} : { paint: true }),
  });
}

function startScrub(p: Extract<Press, { kind: 'card' }>) {
  const st = useDeck.getState();
  // paint-from-selection: in the selection's zone, a stroke that starts on a selected card paints more cards in, and
  // one that starts on an unselected card erases: it deselects the cards it passes. Paint off: the scrub only
  // telescopes and magnifies, so a card can then be tapped.
  const here = selIn(st.sel, p.zone);
  const inSel = st.paint && here.length > 0;
  p.paint = !inSel ? null : here.includes(p.h) ? 'add' : 'erase';
  p.last = null;
  // overlapping-columns: a scrubbed column comes in front of its neighbours, so its magnified cards show whole
  if (document.querySelector(`.dk-ocol[data-z="${CSS.escape(p.zone)}"]`))
    useDeck.setState({ ogFront: p.zone });
}

/**
 * The card under the finger in a scrubbed zone, from the cards' unscaled slots (magnified cards overlap their
 * neighbours, so what is drawn on top is not what the finger is over): the last slot that starts before the finger.
 */
function cardAt(zEl: HTMLElement, x: number, y: number): HTMLElement | null {
  // a fan of a big pile has several rows: the finger works in the row nearest to it
  const rows = [...zEl.querySelectorAll<HTMLElement>('.dk-row')];
  let scope: HTMLElement = zEl;
  if (rows.length > 1) {
    let best = Infinity;
    for (const r of rows) {
      const b = r.getBoundingClientRect();
      const d = y < b.top ? b.top - y : y > b.bottom ? y - b.bottom : 0;
      if (d < best) {
        best = d;
        scope = r;
      }
    }
  }
  const slots = [...scope.querySelectorAll<HTMLElement>('.dk-slot, .dk-cslot')];
  if (!slots.length) return document.elementFromPoint(x, y)?.closest<HTMLElement>('[data-h]') ?? null;
  const vertical = slots[0].classList.contains('dk-cslot');
  // a scrub follows the finger along the row (or down the column) wherever it drifts across it, as a fan that opens
  // below the finger does; only leaving the row's ends by a wide margin stops it
  const zr = scope.getBoundingClientRect();
  if (vertical ? y < zr.top - 60 || y > zr.bottom + 60 : x < zr.left - 40 || x > zr.right + 40) return null;
  let hit: HTMLElement | null = null;
  for (const sl of slots) {
    const r = sl.getBoundingClientRect();
    if ((vertical ? r.top : r.left) <= (vertical ? y : x)) hit = sl;
  }
  return (hit ?? slots[0]).querySelector<HTMLElement>('[data-h]');
}

function scrubAt(p: Extract<Press, { kind: 'card' }>, x: number, y: number) {
  const zEl =
    document.querySelector<HTMLElement>(`.dk-fan[data-z="${CSS.escape(p.zone)}"]`) ??
    document.querySelector<HTMLElement>(`[data-z="${CSS.escape(p.zone)}"]`);
  const el = zEl && cardAt(zEl, x, y);
  if (!el || !zEl) return;
  const h = el.dataset.h!;
  p.cur = h;
  const row = el.closest<HTMLElement>('.dk-row, .dk-col') ?? zEl;
  fisheye(row, x, y);
  if (p.last === null) {
    // the large card goes on the side of the scrubbed row with more room, so it never covers it
    // (measured around the whole zone or fan, so a big pile's other rows stay visible too)
    useDeck.setState({ loupeBox: loupePlacement(zEl.getBoundingClientRect(), window.innerHeight) });
  }
  if (h !== p.last) {
    p.last = h;
    vibrate();
    useDeck.setState({ loupe: h });
  }
  if (p.paint) {
    const st = useDeck.getState();
    const has = selHas(st.sel, h);
    if ((p.paint === 'add' && !has) || (p.paint === 'erase' && has))
      useDeck.setState({ sel: toggleSel(st.sel, p.zone, h) });
  }
}

/**
 * point-out-columns: a tap on an overlapped column's header brings that column to the front; a tap on the front
 * column's header opens its actions sheet, as a tap on any other zone's header does. Spectators only bring it up.
 */
function ogHeadTap(zone: string) {
  const st = useDeck.getState();
  const inFront = st.ogFront === zone || (!st.ogFront && st.focus?.zone === zone);
  if (!inFront) {
    clearFisheye();
    useDeck.setState({ ogFront: zone, focus: null });
    return;
  }
  if (view()?.me.spectator) return;
  useDeck.getState().setSheet({ kind: 'zone', zone });
}

const ogCol = (p: Extract<Press, { kind: 'og' }>, zone: string) => p.cols.find((c) => c.dataset.z === zone);

/**
 * overlapping-columns: a scrub over an overlapped group. Along the headers (or sideways across the group) the finger
 * picks the column whose strip it is over (strips measured when the press began, so nothing slides under it); that
 * column rises above its neighbours, magnified around its top card, which also shows large. Sliding down into the cards scrubs that column as any
 * column scrub does, with the column in front so its magnified cards show whole; back up to the headers, or a wide
 * move sideways, picks again. Nothing is selected.
 */
function ogScrubAt(p: Extract<Press, { kind: 'og' }>, x: number, y: number) {
  if (p.mode === 'col' && (y < p.cardsTop - 4 || Math.abs(x - p.ax) > PULL)) {
    p.mode = 'pick';
    p.zone = null;
    clearFisheye();
    useDeck.setState({ ogFront: null });
  }
  if (p.mode === 'pick') {
    const col = p.cols[columnAt(p.lefts, x)];
    if (!col) return;
    const zone = col.dataset.z!;
    if (zone !== p.zone) {
      p.zone = zone;
      p.ax = x;
      p.ay = y;
      const cards = col.querySelectorAll<HTMLElement>('[data-h]');
      const top = cards[cards.length - 1]?.dataset.h ?? null;
      p.h = top;
      vibrate();
      // the picked column rises above its neighbours; its cards magnify only once they are scrubbed
      clearFisheye();
      useDeck.setState({ ogPick: zone, ogFront: zone, loupe: top });
      return;
    }
    if (y > p.cardsTop && Math.abs(y - p.ay) > COLUMN_LINE && columnScrubs(x - p.ax, y - p.ay)) {
      p.mode = 'col';
      p.ax = x;
      p.h = null;
      useDeck.setState({ ogPick: null });
    } else return;
  }
  const col = p.zone ? ogCol(p, p.zone) : null;
  const colEl = col?.querySelector<HTMLElement>('.dk-col');
  if (!col || !colEl || !col.querySelector('.dk-cslot')) return;
  const el = cardAt(col, x, y);
  if (!el) return;
  fisheye(colEl, x, y);
  const h = el.dataset.h!;
  if (h !== p.h) {
    p.h = h;
    vibrate();
    useDeck.setState({ loupe: h });
  }
}

/**
 * Telescoping: the layout holds still while the finger scrubs (moving it would slide cards under the finger and feel
 * jumpy), and when the finger lifts the row stays exactly as it was just before: the last card scrubbed stays in
 * focus, magnified with its neighbours, until a press outside the zone. Returns whether the focus was kept.
 */
function focusOnLift(p: Extract<Press, { kind: 'card' }>, x: number, y: number): boolean {
  const v = view();
  const z = v && zoneById(v, p.zone);
  if (!z || z.layout === 'free' || !p.last) return false;
  if (!z.cards.some((c) => c.h === p.cur) || !fishZone) return false;
  // kept relative to the row, so it still lines up after the page scrolls
  const r = fishZone.getBoundingClientRect();
  useDeck.setState({ focus: { zone: p.zone, h: p.cur, x: x - r.left, y: y - r.top } });
  return true;
}

/**
 * Rests a row or column on one card, as if a scrub had lifted on it: used by full view, so the table shows the card
 * full view shows (and full view, opened from the zone, starts on the card in focus). Not free zones, and not a closed
 * pile (it has no row).
 */
export function focusCard(zoneId: string, h: string) {
  if (typeof CSS === 'undefined' || !CSS.escape) return; // (no layout to rest outside a browser)
  const sel = CSS.escape(zoneId);
  const row =
    document.querySelector<HTMLElement>(`.dk-fan[data-z="${sel}"] .dk-row.placed`) ??
    document.querySelector<HTMLElement>(`[data-z="${sel}"] .dk-row.placed, [data-z="${sel}"] .dk-col`);
  const card = row?.querySelector<HTMLElement>(`[data-h="${CSS.escape(h)}"]`);
  const slot = card?.closest<HTMLElement>('.dk-slot, .dk-cslot');
  if (!row || !card || !slot) return;
  const r = row.getBoundingClientRect();
  const sr = slot.getBoundingClientRect();
  // the middle of the card's visible strip, along the row (or down the column)
  const vertical = slot.classList.contains('dk-cslot');
  const x = vertical ? r.width / 2 : sr.left - r.left + Math.min(sr.width, card.offsetWidth) / 2;
  const y = vertical ? sr.top - r.top + Math.min(sr.height, card.offsetHeight) / 2 : r.height / 2;
  useDeck.setState({ focus: { zone: zoneId, h, x, y } });
  fisheye(row, r.left + x, r.top + y);
}

/** Puts the resting magnification back after a row or column re-renders (cards added, removed or flipped under it). */
export function refreshFocus(zoneId: string, rowEl: HTMLElement | null) {
  const f = useDeck.getState().focus;
  if (!rowEl || f?.zone !== zoneId || press?.kind === 'card') return;
  const r = rowEl.getBoundingClientRect();
  fisheye(rowEl, r.left + f.x, r.top + f.y);
}

/** Folds a pile's open fan back (and drops a selection made in it). */
export function closePile() {
  const st = useDeck.getState();
  if (!st.openPile) return;
  useDeck.setState({
    openPile: null,
    ...(selIn(st.sel, st.openPile).length
      ? { sel: { items: st.sel.items.filter((i) => i.zone !== st.openPile) } }
      : {}),
  });
}

let fishZone: HTMLElement | null = null;
const reducedMotion = () =>
  typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Grows the cards near the finger in the scrubbed row or column (measured from their unscaled slots). */
function fisheye(zoneEl: HTMLElement, x: number, y: number) {
  if (reducedMotion()) return;
  if (fishZone && fishZone !== zoneEl) clearFisheye();
  fishZone = zoneEl;
  for (const card of zoneEl.querySelectorAll<HTMLElement>('.dk-slot > .card, .dk-cslot > .card')) {
    // measured at the middle of the card's visible strip (its slot), the same place cardAt hit-tests
    const slot = card.parentElement!.getBoundingClientRect();
    const vertical = card.parentElement!.classList.contains('dk-cslot');
    const d = vertical
      ? slot.top + Math.min(slot.height, card.offsetHeight) / 2 - y
      : slot.left + Math.min(slot.width, card.offsetWidth) / 2 - x;
    const s = fisheyeScale(d);
    card.style.scale = s > 1.001 ? s.toFixed(3) : '';
    card.style.zIndex = s > 1.001 ? String(Math.round(s * 100)) : '';
  }
}

function clearFisheye() {
  if (!fishZone) return;
  for (const card of fishZone.querySelectorAll<HTMLElement>('.card')) {
    card.style.scale = '';
    card.style.zIndex = '';
  }
  fishZone = null;
}

// ---------------------------------------------------------------------------
// Drag + hold
// ---------------------------------------------------------------------------

function startDrag(p: Extract<Press, { kind: 'card' }>, x: number, y: number) {
  const v = view()!;
  const z = zoneById(v, p.zone)!;
  const st = useDeck.getState();
  const hs = dragSet(z, p.cur, st.sel, pileOpen(z), (id) => zoneById(v, id)?.cards.map((c) => c.h) ?? []);
  p.mode = 'drag';
  if (st.ogFront) useDeck.setState({ ogFront: null });
  useDeck.setState({ drag: { hs, from: p.zone, x, y, hover: null, turned: false }, loupe: null });
  document.body.classList.add('dk-dragging');
  vibrate();
  dragMove(x, y);
  cancelAnimationFrame(raf);
  const loop = () => {
    if (!useDeck.getState().drag) return;
    if (scrolling) document.querySelector('.dk-board')?.scrollBy(0, scrolling * 9);
    raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);
}

/** zone-arrival-face: turns the carried cards over for this move (and back). */
export function turnCarried() {
  const d = useDeck.getState().drag;
  if (!d) return;
  vibrate();
  useDeck.setState({ drag: { ...d, turned: !d.turned } });
}

/** zone-arrival-face: where a drop on `hover` puts cards: a zone (with its Face on arrival), a hand, or (over no zone) a Default zone. */
function landingTarget(v: TableView, hover: string | null): { toHand: boolean; zoneFace?: ZoneView['face'] } {
  const [k, id] = hover ? splitKey(hover) : ['', ''];
  if (k === 'seat') return { toHand: true };
  const z = k === 'zone' || k === 'lens' ? zoneById(v, id) : undefined;
  return z ? { toHand: z.kind === 'hand', zoneFace: z.face } : { toHand: false };
}

/** zone-arrival-face: how each carried card lands over `hover` (shared by the ghost and the drop). */
/**
 * move-selection-here: the move a drop of these cards on the zone itself would send: each card's landing face and, in
 * a free zone, its open card positions in order (any further cards cascade from the zone's corner, as the server does).
 */
export function selectionMove(v: TableView, hs: string[], zone: ZoneView): Action {
  const faces = landingFaces(v, hs, `zone:${zone.id}`, false);
  if (zone.layout !== 'free') return { type: 'move', cards: hs, to: zone.id, faces };
  const slots = (zone.slots ?? []).filter(
    (p) =>
      !zone.cards.some((c) => Math.abs((c.x ?? 0.1) - p.x) < 0.005 && Math.abs((c.y ?? 0.1) - p.y) < 0.02),
  );
  const positions = Object.fromEntries(hs.slice(0, slots.length).map((h, i) => [h, slots[i]]));
  return { type: 'move', cards: hs, to: zone.id, faces, ...(slots.length ? { positions } : {}) };
}

export function landingFaces(
  v: TableView,
  hs: string[],
  hover: string | null,
  turned: boolean,
): Record<string, 'up' | 'down'> {
  const t = landingTarget(v, hover);
  const out: Record<string, 'up' | 'down'> = {};
  for (const h of hs) {
    const z = v.zones.find((x) => x.cards.some((c) => c.h === h));
    const c = z?.cards.find((x) => x.h === h);
    if (c) out[h] = landingFace({ faceUp: c.faceUp, fromHand: z!.kind === 'hand', turned, ...t });
  }
  return out;
}

function targetAt(x: number, y: number): string | null {
  // (the Turn over button is looked through: a drop under it lands on what is beneath)
  const top = document.elementsFromPoint(x, y).find((e) => !e.closest('.dk-turnover'));
  const el = top?.closest<HTMLElement>('[data-t]');
  return el?.dataset.t ?? null;
}

export function dragMove(x: number, y: number) {
  const st = useDeck.getState();
  const d = st.drag;
  if (!d) return;
  const key = targetAt(x, y);
  scrolling = key === 'edge:up' ? -1 : key === 'edge:down' ? 1 : 0;
  if (key !== d.hover) {
    clearTimeout(holdTimer);
    // the lens stays open while the finger is on it or on its zone
    // (crossing empty table on the way to it does not close it; reaching another target does)
    if (st.lens && key && key !== `lens:${st.lens}` && key !== `zone:${st.lens}`)
      useDeck.setState({ lens: null });
    // in-place-drop: leaving the zone (for another target or open table) takes its caret away
    const placing = !!st.place && key === `zone:${st.place.zone}`;
    if (st.place && !placing) endPlace();
    // lens-preview-on-row: the large card shows only while the finger is on the lens's row (lensMove brings it back),
    // so it never hides the zones the finger is heading for
    if (!key?.startsWith('lens:') && !placing && st.loupe) useDeck.setState({ loupe: null });
    if (key && !key.startsWith('lens') && !key.startsWith('edge'))
      holdTimer = window.setTimeout(() => openTarget(key), HOLD_MS);
  }
  useDeck.setState({ drag: { ...d, x, y, hover: key } });
  freeMove(key, x, y);
  if (key?.startsWith('lens:')) lensMove(x);
  const pl = useDeck.getState().place;
  if (pl && key === `zone:${pl.zone}`) placeMove(x, y);
}

/**
 * in-place-drop: moves the caret in the zone itself. The drop spot is found along the zone's other cards (the carried
 * ones left out), down a column or along a row; the cards near the finger grow and the one at the caret shows large.
 */
function placeMove(x: number, y: number) {
  const st = useDeck.getState();
  const pl = st.place;
  const d = st.drag;
  if (!pl || !d) return;
  const zEl = document.querySelector<HTMLElement>(`[data-z="${CSS.escape(pl.zone)}"]`);
  const slots = zEl
    ? [...zEl.querySelectorAll<HTMLElement>('.dk-slot, .dk-cslot')].filter(
        (sl) => !d.hs.includes(sl.querySelector<HTMLElement>('[data-h]')?.dataset.h ?? ''),
      )
    : [];
  if (!zEl || !slots.length) return; // (a folded hand opening: the next move finds its row)
  const vertical = slots[0].classList.contains('dk-cslot');
  const spans: Span[] = slots.map((sl) => {
    const r = sl.getBoundingClientRect();
    const card = sl.querySelector<HTMLElement>('.card');
    const len = (vertical ? card?.offsetHeight : card?.offsetWidth) || (vertical ? r.height : r.width);
    const start = vertical ? r.top : r.left;
    return { start, strip: start + Math.min(vertical ? r.height : r.width, len), end: start + len };
  });
  if (placeHold && Math.hypot(x - placeHold.x, y - placeHold.y) > LENS_HOLD_PX) placeHold = null;
  const index = placeHold ? spans.length : caretIndex(spans, vertical ? y : x);
  const row = slots[0].closest<HTMLElement>('.dk-row, .dk-col') ?? zEl;
  fisheye(row, x, y);
  const first = slots[0].getBoundingClientRect();
  const card = slots[0].querySelector<HTMLElement>('.card');
  const at = caretAt(spans, index);
  const bar = vertical
    ? { x: first.left, y: at, len: card?.offsetWidth || first.width, vertical }
    : { x: at, y: first.top, len: card?.offsetHeight || first.height, vertical };
  if (index !== pl.index) vibrate();
  const h =
    slots[Math.max(0, Math.min(slots.length - 1, index - 1))].querySelector<HTMLElement>('[data-h]')?.dataset
      .h;
  useDeck.setState({
    place: { zone: pl.zone, index, bar },
    ...(h && h !== st.loupe
      ? { loupe: h, loupeBox: loupePlacement(zEl.getBoundingClientRect(), window.innerHeight) }
      : {}),
  });
}

/** free-zone-group-tools: a spot in pixels as the table stores it (x a fraction of the width, y in 190px units). */
export function toStored(p: { x: number; y: number }, width: number): { x: number; y: number } {
  return {
    x: Math.max(0, Math.min(1, width ? p.x / width : 0)),
    y: Math.max(0, Math.min(FREE_Y_MAX, p.y / BASE_H)),
  };
}

/** free-zone-arrange: the zone's card size, from a card shown in it, or its card width (cards are 2.5 by 3.5). */
export function freeCardSize(zEl: HTMLElement): { w: number; h: number } {
  const shown = zEl.querySelector<HTMLElement>('.dk-fslot .card');
  if (shown?.offsetWidth) return { w: shown.offsetWidth, h: shown.offsetHeight };
  const w = parseFloat(getComputedStyle(zEl).getPropertyValue('--card-w')) || 52;
  return { w, h: w * 1.4 };
}

/** free-zone-arrange: over a free zone, works out (and shows) where each carried card lands; elsewhere clears it. */
function freeMove(key: string | null, x: number, y: number) {
  const st = useDeck.getState();
  const d = st.drag;
  const v = view();
  const [k, id] = key ? splitKey(key) : ['', ''];
  const z = d && v && k === 'zone' ? zoneById(v, id) : undefined;
  const zEl =
    z?.layout === 'free' ? document.querySelector<HTMLElement>(`[data-z="${CSS.escape(id)}"]`) : null;
  const boxEl = zEl?.querySelector<HTMLElement>('.dk-free');
  if (!d || !z || !zEl || !boxEl) {
    if (st.freeDrop) useDeck.setState({ freeDrop: null });
    return;
  }
  const r = boxEl.getBoundingClientRect();
  const box = { w: r.width, h: r.height, lock: boxEl.dataset.lock === '1' };
  const card = freeCardSize(zEl);
  const opts = snapFor(z, getSnapPrefs());
  const others = z.cards
    .filter((c) => !d.hs.includes(c.h))
    .map((c) => ({ x: (c.x ?? 0.1) * box.w, y: (c.y ?? 0.1) * BASE_H }));
  const raw = leadSpot({ x: x - r.left, y: y - r.top }, card);
  const shape = blockShape(v!, d.hs);
  // free-zone-card-positions: a position near the lead wins over the zone's Snap (one card per position, in order)
  const slotPx =
    z.slotSnap !== false ? (z.slots ?? []).map((p) => ({ x: p.x * box.w, y: p.y * BASE_H })) : [];
  const hit = nearestSlot(raw, slotPx, box, card);
  if (hit >= 0) {
    useDeck.setState({
      freeDrop: {
        zone: id,
        box,
        card,
        spots: shape ? block(slotPx[hit], shape, box, card) : slotSpots(hit, d.hs.length, slotPx, box, card),
        guides: [],
        grid: false,
      },
    });
    return;
  }
  const lead = snap(raw, others, box, card, opts);
  useDeck.setState({
    freeDrop: {
      zone: id,
      box,
      card,
      spots: shape ? block(lead.spot, shape, box, card) : cascade(lead.spot, d.hs.length, box, card),
      guides: lead.guides,
      grid: opts.grid,
    },
  });
}

/**
 * free-zone-group-tools: when every carried card comes from one free zone, each card's offset (px) from the card the
 * ghost shows on top (the last carried), so the block lands in its own arrangement; otherwise null (a cascade).
 */
function blockShape(v: TableView, hs: string[]): { x: number; y: number }[] | null {
  if (hs.length < 2) return null;
  const from = v.zones.find((z) => z.cards.some((c) => c.h === hs[0]));
  if (!from || from.layout !== 'free') return null;
  const cards = hs.map((h) => from.cards.find((c) => c.h === h));
  if (cards.some((c) => !c)) return null;
  const w = document
    .querySelector<HTMLElement>(`[data-z="${CSS.escape(from.id)}"] .dk-free`)
    ?.getBoundingClientRect().width;
  if (!w) return null;
  const at = (c: (typeof cards)[number]) => ({ x: (c!.x ?? 0.1) * w, y: (c!.y ?? 0.1) * BASE_H });
  const lead = at(cards[cards.length - 1]);
  return cards.map((c) => ({ x: at(c).x - lead.x, y: at(c).y - lead.y }));
}

/** in-place-drop: takes the caret away (the finger left the zone, or the drag ended). */
function endPlace() {
  clearFisheye();
  placeHold = null;
  useDeck.setState({ place: null, loupe: null });
}

function openTarget(key: string) {
  const st = useDeck.getState();
  const d = st.drag;
  if (!d || d.hover !== key) return;
  const [k, id] = splitKey(key);
  const v = view();
  if (k === 'corner') {
    vibrate();
    useDeck.setState({ map: 'drag', drag: { ...d, hover: null } });
  } else if (k === 'area') {
    if (id === (st.area ?? v?.areas[0]?.id)) return; // drag-tab-targets: the area already shown
    vibrate();
    useDeck.setState({ area: id, map: null, lens: null, drag: { ...d, hover: null } });
  } else if (k === 'zone' && v && narrowPane(id)) {
    // hands-dock: holding over the narrow hand pane widens it first; holding on, the lens opens as anywhere
    vibrate();
    useDeck.setState({ handFocus: id });
    holdTimer = window.setTimeout(() => openTarget(key), HOLD_MS);
  } else if (k === 'zone' && v) {
    const z = zoneById(v, id);
    // no-lens-for-empty-zone: a lens is for choosing a spot among the zone's cards; with none (besides the ones
    // carried) there is only one spot, so a hold just acknowledges the zone
    const rest = z ? z.cards.filter((c) => !d.hs.includes(c.h)).length : 0;
    if (z && !rest) vibrate();
    else if (
      z &&
      z.layout !== 'free' &&
      z.layout !== 'counters' &&
      dropMode(z, getDropMode()) === 'inplace'
    ) {
      // in-place-drop: a caret in the zone itself, at the default spot (the end) until the finger moves away;
      // an overlapped column rises above its neighbours while it shows
      vibrate();
      placeHold = { x: d.x, y: d.y };
      useDeck.setState({
        place: { zone: id, index: rest, bar: { x: 0, y: 0, len: 0, vertical: false } },
        ...(z.overlap ? { ogFront: id } : {}),
      });
      placeMove(d.x, d.y);
      requestAnimationFrame(() => {
        const s2 = useDeck.getState();
        if (s2.place?.zone === id && s2.drag) placeMove(s2.drag.x, s2.drag.y);
      });
    } else if (z && z.layout !== 'free' && z.layout !== 'counters') {
      vibrate();
      lensIdx = 0;
      lensHold = { x: d.x };
      useDeck.setState({ lens: id, lensAt: { x: d.x, y: d.y } });
      requestAnimationFrame(() => {
        alignLens(d.x, d.y);
        lensMove(useDeck.getState().drag?.x ?? d.x);
      });
    }
  } else if (k === 'seat') vibrate();
}

/** hands-dock: the hand pane squeezed narrow beside the focused one. */
export const narrowPane = (zoneId: string) =>
  !!document.querySelector(`.dk-pane.narrow[data-z="${CSS.escape(zoneId)}"]`);

const splitKey = (key: string): [string, string] => {
  const i = key.indexOf(':');
  return i < 0 ? [key, ''] : [key.slice(0, i), key.slice(i + 1)];
};

/** Where the lens's cards sit in its row (centred), measured from the row. */
function lensGeometry(row: HTMLElement) {
  const r = row.getBoundingClientRect();
  const items = [...row.querySelectorAll<HTMLElement>('.dk-lens-card')];
  const n = items.length;
  const cw = items[0]?.offsetWidth || 56;
  const step = n > 1 ? Math.min(cw + 8, (r.width - cw - 40) / (n - 1)) : 0;
  const total = step * Math.max(0, n - 1) + cw;
  const left0 = (r.width - total) / 2;
  return { r, items, n, cw, step, total, left0 };
}

/**
 * The lens opens with the default drop spot under the finger: the right end of its row (a pile's top, the end of a
 * spread, column or hand). Shifts the lens so the row's end lands at the finger (it stays on screen).
 */
function alignLens(x: number, y: number) {
  const row = document.querySelector<HTMLElement>('.dk-lens-row');
  const at = useDeck.getState().lensAt;
  if (!row || !at) return;
  const { r, left0, total } = lensGeometry(row);
  const end = r.left + left0 + total;
  useDeck.setState({ lensAt: { x: at.x + (x - end), y } });
}

/** Lays out the lens around the finger: cards near it grow, a gap and a marker show where the card will land. */
export function lensMove(x: number) {
  const row = document.querySelector<HTMLElement>('.dk-lens-row');
  if (!row) return;
  const { r, items, n, cw, step, left0 } = lensGeometry(row);
  const rel = x - r.left;
  const centers = items.map((_, i) => left0 + i * step + cw / 2);
  // the marker starts at the default spot and follows the finger once it moves away from where the lens opened
  if (lensHold && Math.abs(x - lensHold.x) > LENS_HOLD_PX) lensHold = null;
  const idx = lensHold ? n : centers.filter((c) => c < rel).length;
  if (idx !== lensIdx) vibrate();
  lensIdx = idx;
  // floating-fans: the card under the finger shows large in the loupe, as when scrubbing to view
  let near = -1;
  centers.forEach((c, i) => {
    if (near < 0 || Math.abs(c - rel) < Math.abs(centers[near] - rel)) near = i;
  });
  const h = near >= 0 ? items[near].querySelector<HTMLElement>('[data-h]')?.dataset.h : undefined;
  if (h && useDeck.getState().loupe !== h)
    useDeck.setState({ loupe: h, loupeBox: loupePlacement(row.getBoundingClientRect(), window.innerHeight) });
  const gap = Math.max(14, Math.min(34, step));
  items.forEach((el, i) => {
    const c = centers[i] + (i < idx ? -gap / 2 : gap / 2);
    const s = 1 + 0.5 * Math.max(0, 1 - Math.abs(centers[i] - rel) / 90);
    el.style.left = `${c - cw / 2}px`;
    el.style.transform = `scale(${s})`;
    el.style.zIndex = String(Math.round(s * 100));
  });
  const caret = row.querySelector<HTMLElement>('.dk-caret');
  if (caret) {
    const cx = !n
      ? r.width / 2
      : idx === 0
        ? centers[0] - cw / 2 - gap / 2
        : idx === n
          ? centers[n - 1] + cw / 2 + gap / 2
          : (centers[idx - 1] + centers[idx]) / 2;
    caret.style.left = `${Math.max(4, Math.min(r.width - 4, cx))}px`;
  }
}

async function endDrag(drop: boolean) {
  const st = useDeck.getState();
  // collapsible-hands: my own drops on my hand do not flash it open
  const mine = view()?.zones.find((z) => z.kind === 'hand' && z.seatId === view()?.me.seatId)?.id;
  if (mine && st.drag && (st.drag.hover === `zone:${mine}` || st.lens === mine))
    useHand.setState({ droppedAt: performance.now() });
  const d = st.drag;
  const pl = st.place;
  if (pl) endPlace();
  const fd = st.freeDrop;
  if (fd) useDeck.setState({ freeDrop: null });
  clearTimeout(holdTimer);
  scrolling = 0;
  cancelAnimationFrame(raf);
  document.body.classList.remove('dk-dragging');
  useDeck.setState({ drag: null, lens: null, map: null, loupe: null });
  const v = view();
  if (!d || !drop || !d.hover || !v) return;
  const [k, id] = splitKey(d.hover);
  let action: Parameters<ReturnType<typeof useTable.getState>['send']>[0] | null = null;
  // zone-arrival-face: each card's face as the carried card showed it (the zone's Face on arrival wins on the server too)
  const faceFor = (_to: ZoneView | undefined) => ({ faces: landingFaces(v, d.hs, d.hover, !!d.turned) });
  // a drop on a zone that already holds every carried card changes nothing
  const lands = (z: ZoneView | undefined) => !!z && d.hs.some((h) => !z.cards.some((c) => c.h === h));
  if (k === 'lens') {
    const z = zoneById(v, id);
    if (!z) return;
    const rest = z.cards.filter((c) => !d.hs.includes(c.h)).length;
    // the lens shows a pile bottom to top (left to right); index 0 is a pile's top
    const index = z.layout === 'pile' ? displayToPileIndex(lensIdx, rest) : lensIdx;
    action = { type: 'move', cards: d.hs, to: id, index, ...faceFor(z) };
  } else if (k === 'zone') {
    const z = zoneById(v, id);
    if (!z || z.layout === 'counters' || z.layout === 'text') return;
    if (z.layout === 'free') {
      // free-zone-arrange: each card lands on the outline shown for it
      if (fd?.zone !== id) return;
      const positions = Object.fromEntries(d.hs.map((h, i) => [h, toStored(fd.spots[i], fd.box.w)]));
      action = { type: 'move', cards: d.hs, to: id, positions, ...faceFor(z) };
    } else if (pl?.zone === id)
      action = { type: 'move', cards: d.hs, to: id, index: pl.index, ...faceFor(z) };
    else if (lands(z)) action = { type: 'move', cards: d.hs, to: id, ...faceFor(z) };
  } else if (k === 'seat') {
    const hand = v.zones.find((z) => z.kind === 'hand' && z.seatId === id);
    if (hand && lands(hand)) action = { type: 'move', cards: d.hs, to: hand.id, ...faceFor(hand) };
  }
  if (!action) return;
  // dropping the selection clears it; moving an unselected card leaves the picks alone
  if (d.hs.some((h) => selHas(st.sel, h))) useDeck.getState().clearSel();
  markDropped(d.hs); // move-animations: it is already where it lands
  await useTable.getState().send(action); // the table store shows any error or notice
}
