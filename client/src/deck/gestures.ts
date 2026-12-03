/**
 * Deckbound's one gesture vocabulary, at window level:
 * - tap a card: select it (a pile: open its actions); hold still or slide along a row: scrub with the loupe;
 *   once a card in the zone is selected, a scrub paints the selection on or off.
 * - pull a card up (or move it in a pile, column or free zone): drag it, with the selection.
 * - while dragging: hold over a target to open it (zone -> lens, top corner -> area map, area -> that area),
 *   hold near the top or bottom edge to scroll, release to drop.
 * - tap a player chip: see their side of the table; hold it: turns.
 * - swipe the empty board sideways: change areas.
 */
import type { TableView, ZoneView } from '@vct/shared';
import { useTable } from '../store/table';
import { useApp } from '../store/app';
import { useDeck } from './store';

export const HOLD_MS = 500;
const PREVIEW_MS = 420;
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
const isRow = (z: ZoneView) => z.layout === 'spread' || z.kind === 'hand';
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
      paint: 'on' | 'off' | null;
      last: string | null;
    }
  | { kind: 'pile'; zone: string }
  | { kind: 'chip'; seat: string; x0: number; y0: number; timer: number }
  | { kind: 'swipe'; x0: number; y0: number };

let press: Press | null = null;
let holdTimer = 0;
let lensIdx = 0;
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

let lastTap: (Tap & { sel: { zone: string | null; hs: string[] } }) | null = null;
let pileTimer = 0;

export interface GestureHooks {
  onPile(zone: string): void;
  onInfo(h: string): void;
  onChipTap(seat: string): void;
  onChipHold(seat: string): void;
  onSwipe(dir: 1 | -1): void;
}

export function installGestures(hooks: GestureHooks): () => void {
  const down = (e: PointerEvent) => {
    if (e.button > 0 || useDeck.getState().drag || useDeck.getState().sheet) return;
    const t = e.target as Element | null;
    if (!t || t.closest('.overlay, .dk-map, .sheet, .dk-drawer')) return;
    const v = view();
    if (!v) return;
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
      };
      p.timer = window.setTimeout(() => {
        if (press === p && p.mode === 'pending') {
          p.mode = 'scrub';
          startScrub(p);
          scrubAt(p, p.x0, p.y0);
        }
      }, PREVIEW_MS);
      press = p;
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
    if (!p) return;
    const x = e.clientX;
    const y = e.clientY;
    if (p.kind === 'chip') {
      if (Math.hypot(x - p.x0, y - p.y0) > 10) {
        clearTimeout(p.timer);
        press = null;
      }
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
      if (isRow(z) && Math.abs(dx) > Math.abs(dy)) {
        p.mode = 'scrub';
        startScrub(p);
      } else if (canHandle(v, z)) startDrag(p, x, y);
      else {
        press = null;
        return;
      }
    }
    if (p.mode === 'scrub') {
      if (p.y0 - y > PULL && canHandle(v, z)) {
        useDeck.setState({ loupe: null });
        startDrag(p, x, y);
      } else scrubAt(p, x, y);
    }
    if (p.mode === 'drag') dragMove(x, y);
  };

  const up = (e: PointerEvent, cancel = false) => {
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
    if (p.kind === 'swipe') {
      const dx = e.clientX - p.x0;
      const dy = e.clientY - p.y0;
      if (!cancel && Math.abs(dx) > 70 && Math.abs(dy) < 50) hooks.onSwipe(dx < 0 ? 1 : -1);
      return;
    }
    clearTimeout(p.timer);
    if (p.mode === 'pending') {
      if (!cancel) tapCard(p.h, p.zone, hooks, { h: p.h, t: performance.now(), x: e.clientX, y: e.clientY });
      return;
    }
    if (p.mode === 'scrub') {
      useDeck.setState({ loupe: null });
      return;
    }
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
  const onCancel = (e: PointerEvent) => up(e, true);
  document.addEventListener('pointerdown', down);
  document.addEventListener('pointermove', move, { passive: false });
  document.addEventListener('pointerup', onUp);
  document.addEventListener('pointercancel', onCancel);
  document.addEventListener('contextmenu', onContext);
  return () => {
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
  if (isDoubleTap(lastTap, tap)) {
    clearTimeout(pileTimer);
    useDeck.setState({ sel: lastTap!.sel });
    lastTap = null;
    return hooks.onInfo(h);
  }
  lastTap = { ...tap, sel: st.sel };
  if (z.layout === 'pile') {
    // wait a moment so a second tap can open the top card's info instead of the pile's actions
    clearTimeout(pileTimer);
    pileTimer = window.setTimeout(() => hooks.onPile(zoneId), DOUBLE_TAP_MS);
    return;
  }
  if (!canHandle(v, z)) return;
  const hs = st.sel.zone === zoneId ? st.sel.hs : [];
  const next = hs.includes(h) ? hs.filter((x) => x !== h) : [...hs, h];
  useDeck.setState({ sel: next.length ? { zone: zoneId, hs: next } : { zone: null, hs: [] } });
}

function startScrub(p: Extract<Press, { kind: 'card' }>) {
  const st = useDeck.getState();
  p.paint = st.sel.zone === p.zone && st.sel.hs.length ? (st.sel.hs.includes(p.h) ? 'off' : 'on') : null;
  p.last = null;
}

function scrubAt(p: Extract<Press, { kind: 'card' }>, x: number, y: number) {
  const el = document.elementFromPoint(x, y)?.closest<HTMLElement>('[data-h]');
  const zEl = el?.closest<HTMLElement>('[data-z]');
  if (!el || zEl?.dataset.z !== p.zone) return;
  const h = el.dataset.h!;
  p.cur = h;
  if (h !== p.last) {
    p.last = h;
    vibrate();
    useDeck.setState({ loupe: h });
  }
  if (p.paint) {
    const st = useDeck.getState();
    const has = st.sel.hs.includes(h);
    if (p.paint === 'on' && !has) useDeck.setState({ sel: { zone: p.zone, hs: [...st.sel.hs, h] } });
    if (p.paint === 'off' && has) {
      const hs = st.sel.hs.filter((x) => x !== h);
      useDeck.setState({ sel: hs.length ? { zone: p.zone, hs } : { zone: null, hs: [] } });
    }
  }
}

// ---------------------------------------------------------------------------
// Drag + hold
// ---------------------------------------------------------------------------

function startDrag(p: Extract<Press, { kind: 'card' }>, x: number, y: number) {
  const v = view()!;
  const z = zoneById(v, p.zone)!;
  const st = useDeck.getState();
  let hs =
    st.sel.zone === p.zone && st.sel.hs.includes(p.cur)
      ? z.cards.filter((c) => st.sel.hs.includes(c.h)).map((c) => c.h)
      : [p.cur];
  if (z.layout === 'pile') hs = st.sel.zone === p.zone && st.sel.hs.length ? hs : [z.cards[0].h];
  p.mode = 'drag';
  useDeck.setState({ drag: { hs, from: p.zone, x, y, hover: null }, loupe: null });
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

function targetAt(x: number, y: number): string | null {
  const el = document.elementFromPoint(x, y)?.closest<HTMLElement>('[data-t]');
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
    if (key && !key.startsWith('lens') && !key.startsWith('edge'))
      holdTimer = window.setTimeout(() => openTarget(key), HOLD_MS);
  }
  useDeck.setState({ drag: { ...d, x, y, hover: key } });
  if (key?.startsWith('lens:')) lensMove(x);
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
    vibrate();
    useDeck.setState({ area: id, map: null, lens: null, drag: { ...d, hover: null } });
  } else if (k === 'zone' && v) {
    const z = zoneById(v, id);
    if (z && z.layout !== 'free' && z.layout !== 'counters') {
      vibrate();
      lensIdx = 0;
      useDeck.setState({ lens: id, lensAt: { x: d.x, y: d.y } });
      requestAnimationFrame(() => lensMove(useDeck.getState().drag?.x ?? 0));
    }
  } else if (k === 'seat') vibrate();
}

const splitKey = (key: string): [string, string] => {
  const i = key.indexOf(':');
  return i < 0 ? [key, ''] : [key.slice(0, i), key.slice(i + 1)];
};

/** Lays out the lens around the finger: cards near it grow, a gap and a marker show where the card will land. */
export function lensMove(x: number) {
  const row = document.querySelector<HTMLElement>('.dk-lens-row');
  if (!row) return;
  const r = row.getBoundingClientRect();
  const items = [...row.querySelectorAll<HTMLElement>('.dk-lens-card')];
  const n = items.length;
  const cw = items[0]?.offsetWidth || 56;
  const step = n > 1 ? Math.min(cw + 8, (r.width - cw - 40) / (n - 1)) : 0;
  const total = step * Math.max(0, n - 1) + cw;
  const left0 = (r.width - total) / 2;
  const rel = x - r.left;
  const centers = items.map((_, i) => left0 + i * step + cw / 2);
  const idx = centers.filter((c) => c < rel).length;
  if (idx !== lensIdx) vibrate();
  lensIdx = idx;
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
  const d = st.drag;
  clearTimeout(holdTimer);
  scrolling = 0;
  cancelAnimationFrame(raf);
  document.body.classList.remove('dk-dragging');
  useDeck.setState({ drag: null, lens: null, map: null });
  const v = view();
  if (!d || !drop || !d.hover || !v) return;
  const [k, id] = splitKey(d.hover);
  let action: Parameters<ReturnType<typeof useTable.getState>['send']>[0] | null = null;
  // playing a card out of a hand onto the table puts it face up (Flip turns it down again)
  const fromHand = zoneById(v, d.from)?.kind === 'hand';
  const faceFor = (to: ZoneView | undefined) =>
    fromHand && to && to.kind !== 'hand' ? { face: 'up' as const } : {};
  if (k === 'lens') {
    const z = zoneById(v, id);
    if (!z) return;
    const rest = z.cards.filter((c) => !d.hs.includes(c.h)).length;
    // the lens shows a pile bottom to top (left to right); index 0 is a pile's top
    const index = z.layout === 'pile' ? rest - lensIdx : lensIdx;
    action = { type: 'move', cards: d.hs, to: id, index, ...faceFor(z) };
  } else if (k === 'zone') {
    const z = zoneById(v, id);
    if (!z || z.layout === 'counters') return;
    if (z.layout === 'free') {
      const box = document
        .querySelector<HTMLElement>(`[data-z="${CSS.escape(id)}"] .dk-free`)
        ?.getBoundingClientRect();
      if (!box) return;
      const pos = {
        x: clamp01((d.x - box.left) / box.width - 0.08),
        y: clamp01((d.y - box.top) / box.height - 0.2),
      };
      action = { type: 'move', cards: d.hs, to: id, pos, ...faceFor(z) };
    } else if (id !== d.from) action = { type: 'move', cards: d.hs, to: id, ...faceFor(z) };
  } else if (k === 'seat') {
    const hand = v.zones.find((z) => z.kind === 'hand' && z.seatId === id);
    if (hand && hand.id !== d.from) action = { type: 'move', cards: d.hs, to: hand.id };
  }
  if (!action) return;
  useDeck.getState().clearSel();
  const ack = await useTable.getState().send(action);
  if (!ack.ok && ack.error) useApp.getState().toast(ack.error);
  else if (ack.notice) useApp.getState().toast(ack.notice);
}

const clamp01 = (n: number) => Math.max(0, Math.min(0.92, n));
