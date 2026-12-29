/**
 * zone-move-far: the arrows that move zones while editing an area. A tap moves one place; holding (or right-clicking)
 * offers the first or last place, or halfway there. The menu belongs to the table, not to the zone that moves away.
 */
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { create } from 'zustand';
import { groupOrder, halfwayIndex, slotGroup, type TableView } from '@vct/shared';
import { useTable } from '../store/table';
import { HOLD_MS } from './gestures';

type Dir = -1 | 1;
type Menu = { area: string; slots: string[]; dir: Dir; at: DOMRect; from: HTMLElement };
const useMoveMenu = create<{ menu: Menu | null }>(() => ({ menu: null }));
const close = () => useMoveMenu.setState({ menu: null });

/** Scrolls my page, if needed, so the first of these slots is in view (its header above all). */
export function showSlots(area: string, slots: string[]) {
  const view = useTable.getState().view;
  const first = view?.areas.find((a) => a.id === area)?.slots.find((x) => slots.includes(x));
  if (!view || !first) return;
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      const g = slotGroup(first);
      const el = view.zones
        .filter((z) => z.id === g || z.group === g)
        .map((z) => document.querySelector(`.dk-board [data-z="${CSS.escape(z.id)}"]`))
        .find((x) => x);
      el?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      el?.querySelector('.dk-zh')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }),
  );
}

export async function moveSlots(area: string, slots: string[], to: { step: Dir } | { index: number }) {
  const ack = await useTable.getState().send({ type: 'zonesMove', area, slots, to });
  if (ack.ok) showSlots(area, slots);
  return ack.ok;
}

export function ZoneArrow({
  area,
  slots,
  dir,
  label,
  disabled,
}: {
  area: string;
  /** The slots to move. */
  slots: string[];
  dir: Dir;
  label: string;
  disabled: boolean;
}) {
  const hold = useRef<{ t: number; x: number; y: number } | null>(null);
  const held = useRef(false);
  const cancel = () => {
    if (hold.current) clearTimeout(hold.current.t);
    hold.current = null;
  };
  useEffect(() => cancel, []);
  const open = (from: HTMLElement) =>
    useMoveMenu.setState({ menu: { area, slots, dir, at: from.getBoundingClientRect(), from } });
  return (
    <button
      className="dk-zarrow"
      aria-label={label}
      title={`Hold for ${dir < 0 ? 'first' : 'last'} or halfway`}
      disabled={disabled}
      onPointerDown={(e) => {
        held.current = false;
        cancel();
        if (e.button > 0) return;
        const from = e.currentTarget;
        hold.current = {
          x: e.clientX,
          y: e.clientY,
          t: window.setTimeout(() => {
            hold.current = null;
            held.current = true;
            navigator.vibrate?.(10);
            open(from);
          }, HOLD_MS),
        };
      }}
      onPointerMove={(e) => {
        if (hold.current && Math.hypot(e.clientX - hold.current.x, e.clientY - hold.current.y) > 10) cancel();
      }}
      onPointerUp={cancel}
      onPointerCancel={cancel}
      onContextMenu={(e) => {
        e.preventDefault();
        if (held.current) return; // (the hold has just opened it)
        if (hold.current) held.current = true;
        cancel();
        open(e.currentTarget);
      }}
      onClick={(e) => {
        // (the click that ends a hold only opened the menu; a key press is never one)
        if (held.current && e.detail > 0) held.current = false;
        else void moveSlots(area, slots, { step: dir });
      }}
    >
      {dir < 0 ? '←' : '→'}
    </button>
  );
}

/** The open menu, for the area being edited. */
export function ZoneMoveMenu({ view, areaId }: { view: TableView; areaId: string | null }) {
  const menu = useMoveMenu((s) => s.menu);
  const ref = useRef<HTMLDivElement>(null);
  const [busy, setBusy] = useState(false);
  const [pos, setPos] = useState({ left: 0, top: 0 });
  const all = view.areas.find((a) => a.id === areaId)?.slots ?? [];
  const live = !!menu && menu.area === areaId && menu.slots.some((x) => all.includes(x));
  useEffect(() => {
    if (menu && !live) close();
  }, [menu, live]);
  useEffect(() => close, []);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!menu || !el) return;
    const { offsetWidth: w, offsetHeight: h } = el;
    const { at } = menu;
    const under = at.bottom + 6;
    setPos({
      left: Math.max(8, Math.min(window.innerWidth - w - 8, at.left + at.width / 2 - w / 2)),
      top: under + h > window.innerHeight - 8 ? Math.max(8, at.top - h - 6) : under,
    });
    el.querySelector('button')?.focus({ preventScroll: true });
  }, [menu, live]);
  useEffect(() => {
    if (!menu) return;
    const away = (e: Event) => {
      if (!ref.current?.contains(e.target as Node)) close();
    };
    const key = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      close();
      if (menu.from.isConnected) menu.from.focus();
    };
    document.addEventListener('pointerdown', away, true);
    document.addEventListener('keydown', key);
    return () => {
      document.removeEventListener('pointerdown', away, true);
      document.removeEventListener('keydown', key);
    };
  }, [menu]);
  if (!menu || !live) return null;
  const { slots, dir } = menu;
  const end = dir < 0 ? 'first' : 'last';
  const go = async (index: number) => {
    setBusy(true);
    const ok = await moveSlots(menu.area, slots, { index });
    setBusy(false);
    const now = useTable.getState().view?.areas.find((a) => a.id === menu.area)?.slots ?? [];
    const far = groupOrder(now, slots, { index: dir < 0 ? 0 : now.length });
    if (!ok || far.every((x, i) => x === now[i])) close();
  };
  return (
    <div ref={ref} className="dk-movemenu" role="group" aria-label={`Move to ${end}`} style={pos}>
      <button disabled={busy} onClick={() => void go(halfwayIndex(all, slots, dir))}>
        Halfway to {end}
      </button>
      <button disabled={busy} onClick={() => void go(dir < 0 ? 0 : all.length)}>
        {dir < 0 ? 'First' : 'Last'}
      </button>
    </div>
  );
}
