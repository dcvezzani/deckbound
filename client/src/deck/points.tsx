/**
 * point-out: shows the points other players (and I) make. Pointed cards and zones get a pulsing ring in the
 * pointer's color and their name beside the first one; when none of it is on screen, the tab of an area that shows
 * it, or the chip of the player whose hand or side holds it, pulses instead, with a short note.
 */
import { useEffect, useRef } from 'react';
import type { TableView, ZoneView } from '@vct/shared';
import { POINT_MS, usePoints, type Point } from '../lib/points';
import { inkOn } from '../table/anim';
import { useDeck, zoneTitle } from './store';
import { useTable } from '../store/table';
import { getSocket } from '../store/app';

const OFF_BOARD = '.dk-ghost, .dk-loupe, .dk-lens, .dk-riffle, .dk-flight, [role="dialog"]';

const visible = (el: Element | null): el is HTMLElement => {
  if (!el || el.closest(OFF_BOARD)) return false;
  const r = el.getBoundingClientRect();
  return r.width > 0 && r.height > 0;
};

/** Where a point lands for this viewer. Pure apart from the lookups it is given (tested). */
export function pointTarget(
  view: Pick<TableView, 'zones' | 'areas' | 'seats' | 'me'>,
  p: Pick<Point, 'playerId' | 'handles' | 'zone' | 'hand'>,
  look: {
    card(h: string): boolean;
    zone(id: string): boolean;
    tab(areaId: string): boolean;
    currentArea?: string;
  },
):
  | { kind: 'cards'; handles: string[] }
  | { kind: 'zone'; zone: string }
  | { kind: 'area'; area: string; note: string }
  | { kind: 'seat'; seat: string; note: string }
  | null {
  const who = view.seats.find((s) => s.playerId === p.playerId)?.name ?? 'Someone';
  const shown = p.handles.filter((h) => look.card(h));
  if (shown.length) return { kind: 'cards', handles: shown };
  if (p.zone && look.zone(p.zone)) return { kind: 'zone', zone: p.zone };
  const zone: ZoneView | undefined = p.zone
    ? view.zones.find((z) => z.id === p.zone)
    : (view.zones.find((z) => z.cards.some((c) => p.handles.includes(c.h))) ??
      view.zones.find((z) => z.id === p.hand));
  if (!zone) return null;
  const what = p.zone ? zoneTitle(view as TableView, zone) : 'a card';
  for (const a of view.areas) {
    if (a.id === look.currentArea) continue;
    if (!a.slots.includes(zone.id) && !(zone.group && a.slots.includes(zone.group))) continue;
    if (look.tab(a.id)) return { kind: 'area', area: a.id, note: `${who} points at ${what} in ${a.name}` };
  }
  if (zone.seatId) {
    const owner = view.seats.find((s) => s.id === zone.seatId);
    const where =
      zone.kind === 'hand'
        ? owner?.playerId === p.playerId
          ? 'their hand'
          : owner?.id === view.me.seatId
            ? 'your hand'
            : `${owner?.name ?? 'a'}’s hand`
        : zoneTitle(view as TableView, zone);
    return {
      kind: 'seat',
      seat: zone.seatId,
      note: `${who} points at ${p.zone ? what : 'a card'} in ${where}`,
    };
  }
  return null;
}

/** Plays each new point once, on whatever shows it now. */
export function usePointPulses(view: TableView) {
  const points = usePoints((s) => s.points);
  const done = useRef(new Set<number>());
  const viewRef = useRef(view);
  viewRef.current = view;
  useEffect(() => {
    for (const p of points) {
      if (done.current.has(p.id)) continue;
      done.current.add(p.id);
      requestAnimationFrame(() => play(viewRef.current, p));
    }
    const live = new Set(points.map((p) => p.id));
    for (const id of done.current) if (!live.has(id)) done.current.delete(id);
  }, [points]);
}

function play(view: TableView, p: Point) {
  const seat = view.seats.find((s) => s.playerId === p.playerId);
  if (!seat) return;
  const current = document.querySelector<HTMLElement>('[data-area][aria-pressed="true"]')?.dataset.area;
  const q = (sel: string) => [...document.querySelectorAll<HTMLElement>(sel)].filter(visible);
  const cardEls = (h: string) => q(`[data-h="${CSS.escape(h)}"]`);
  const zoneEl = (id: string) => q(`[data-z="${CSS.escape(id)}"]`)[0];
  const t = pointTarget(view, p, {
    card: (h) => cardEls(h).length > 0,
    zone: (id) => !!zoneEl(id),
    tab: (id) => q(`[data-area="${CSS.escape(id)}"]`).length > 0,
    currentArea: current,
  });
  if (!t) return;
  let els: HTMLElement[] = [];
  if (t.kind === 'cards') els = t.handles.flatMap(cardEls);
  else if (t.kind === 'zone') els = [zoneEl(t.zone)!];
  else if (t.kind === 'area') els = q(`[data-area="${CSS.escape(t.area)}"]`).slice(0, 1);
  else els = q(`[data-seat="${CSS.escape(t.seat)}"]`).slice(0, 1);
  // a newer point from the same player replaces the last one
  clearShown(p.playerId);
  const tag =
    els[0] && (t.kind === 'cards' || t.kind === 'zone') ? pointTag(seat.name, seat.color, els[0]) : null;
  for (const el of els) pulse(el, seat.color);
  shownBy.set(p.playerId, { els, tag });
  if (t.kind === 'area' || t.kind === 'seat') useDeck.getState().toast(t.note);
}

const shownBy = new Map<string, { els: HTMLElement[]; tag: HTMLElement | null }>();
function clearShown(playerId: string) {
  const was = shownBy.get(playerId);
  if (!was) return;
  for (const el of was.els) el.removeAttribute('data-point');
  was.tag?.remove();
  shownBy.delete(playerId);
}

/** A ring in the pointer's color that pulses three times; it takes itself off. */
export function pulse(el: HTMLElement, color: string) {
  el.style.setProperty('--pt', color);
  el.removeAttribute('data-point');
  void el.offsetWidth;
  el.setAttribute('data-point', '');
  setTimeout(() => el.removeAttribute('data-point'), POINT_MS - 300);
}

/** The pointer's name beside what they point at. */
function pointTag(name: string, color: string, at: HTMLElement) {
  const r = at.getBoundingClientRect();
  const el = document.createElement('div');
  el.className = 'dk-anim-actor dk-point-tag';
  el.dataset.testid = 'point-tag';
  el.textContent = name;
  Object.assign(el.style, {
    left: `${r.left + r.width / 2}px`,
    top: `${Math.max(4, r.top - 26)}px`,
    background: color,
    color: inkOn(color),
  });
  document.body.appendChild(el);
  setTimeout(() => el.remove(), POINT_MS - 300);
  return el;
}

/** Point some cards or a zone out to everyone (refusals, such as pointing too fast, are ignored). */
export function sendPoint(body: { cards?: string[]; zone?: string }) {
  const tableId = useTable.getState().tableId;
  const s = getSocket();
  if (!tableId || !s) return;
  s.request({ t: 'table.point', tableId, ...body }).catch(() => {});
}

/** A zone header's small menu (outside Edit mode): Point out. Closes on any press outside it. */
export function ZoneMenu({ zone, onClose }: { zone: string; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const away = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) onClose();
    };
    document.addEventListener('pointerdown', away, true);
    return () => document.removeEventListener('pointerdown', away, true);
  }, [onClose]);
  return (
    <div className="dk-zmenu" role="menu" ref={ref}>
      <button
        role="menuitem"
        onClick={(e) => {
          e.stopPropagation();
          sendPoint({ zone });
          onClose();
        }}
      >
        Point out
      </button>
    </div>
  );
}
