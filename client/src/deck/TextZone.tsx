/**
 * text-zones: a zone that shows a short text, large and centred, shrunk to fit. Any seated player holds it (or taps
 * it while empty) to write; another player's change makes it glow in their color with their name.
 */
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ZONE_TEXT_MAX, type TableView, type ZoneView } from '@vct/shared';
import { Sheet } from '../components/ui';
import { useTable } from '../store/table';
import { glow, nameTag } from './anims';
import { HOLD_MS } from './gestures';
import { useDeck, zoneTitle } from './store';

const MAX_PX = 28;
const MIN_PX = 13;

/** The largest font size (MAX_PX down to MIN_PX) at which the text fits its box. */
export function fitFont(fits: (px: number) => boolean): number {
  for (let px = MAX_PX; px > MIN_PX; px--) if (fits(px)) return px;
  return MIN_PX;
}

export function TextZoneBody({ view, zone }: { view: TableView; zone: ZoneView }) {
  const text = zone.text ?? '';
  const box = useRef<HTMLDivElement>(null);
  const [px, setPx] = useState(MAX_PX);
  const canEdit = !view.me.spectator;

  // fit the text to the box, again whenever the box changes size
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const fit = () => {
      const p = el.querySelector<HTMLElement>('p');
      if (!p) return;
      setPx(
        fitFont((n) => {
          p.style.fontSize = `${n}px`;
          return p.scrollHeight <= el.clientHeight && p.scrollWidth <= el.clientWidth;
        }),
      );
    };
    fit();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(fit) : null;
    ro?.observe(el);
    return () => ro?.disconnect();
  }, [text]);

  // another player's change: a glow in their color and their name
  const last = useRef(text);
  useEffect(() => {
    if (last.current === text) return;
    last.current = text;
    const entry = view.log.at(-1);
    if (!entry?.actor || entry.actor === view.me.playerId) return;
    const seat = view.seats.find((s) => s.playerId === entry.actor);
    const section = box.current?.closest<HTMLElement>('[data-z]');
    if (!seat || !section) return;
    glow(section, seat.color);
    const r = section.getBoundingClientRect();
    nameTag(seat.name, seat.color, {
      left: r.left,
      top: r.top,
      width: r.width,
      height: r.height,
    }).dataset.testid = 'text-tag';
  }, [text]);

  // hold to write (or tap while empty)
  const hold = useRef<{ t: number; x: number; y: number } | null>(null);
  const open = () => useDeck.getState().setSheet({ kind: 'text', zone: zone.id });
  const cancel = () => {
    if (hold.current) clearTimeout(hold.current.t);
    hold.current = null;
  };
  useEffect(() => cancel, []);

  return (
    <div
      ref={box}
      className={`dk-text${text ? '' : ' empty'}`}
      data-testid={`text-${zone.name}`}
      onPointerDown={(e) => {
        if (!canEdit || e.button > 0) return;
        cancel();
        hold.current = {
          t: window.setTimeout(() => {
            hold.current = null;
            open();
          }, HOLD_MS),
          x: e.clientX,
          y: e.clientY,
        };
      }}
      onPointerMove={(e) => {
        if (hold.current && Math.hypot(e.clientX - hold.current.x, e.clientY - hold.current.y) > 10) cancel();
      }}
      onPointerUp={() => {
        const wasHolding = !!hold.current;
        cancel();
        if (wasHolding && !text && canEdit) open();
      }}
      onPointerCancel={cancel}
      onPointerLeave={cancel}
      onContextMenu={(e) => e.preventDefault()}
    >
      {text ? (
        <p style={{ fontSize: px }}>{text}</p>
      ) : canEdit ? (
        <p className="hint">Hold to write…</p>
      ) : null}
    </div>
  );
}

/** The text zone's edit sheet: a text box with a counter, Save and Cancel. */
export function TextSheet({
  view,
  zoneId,
  onClose,
}: {
  view: TableView;
  zoneId: string;
  onClose: () => void;
}) {
  const z = view.zones.find((x) => x.id === zoneId && x.layout === 'text');
  const [value, setValue] = useState(z?.text ?? '');
  if (!z || view.me.spectator) return null;
  const save = async () => {
    await useTable.getState().send({ type: 'zoneText', zone: z.id, text: value });
    onClose();
  };
  return (
    <Sheet title={zoneTitle(view, z)} onClose={onClose}>
      <textarea
        id="dk-ztext"
        aria-label={`Text of ${zoneTitle(view, z)}`}
        value={value}
        maxLength={ZONE_TEXT_MAX}
        rows={5}
        autoFocus
        onChange={(e) => setValue(e.target.value)}
      />
      <p className="muted" data-testid="text-count">
        {value.length}/{ZONE_TEXT_MAX}
      </p>
      <div className="actions">
        <button className="primary" onClick={save}>
          Save
        </button>
        <button onClick={onClose}>Cancel</button>
      </div>
    </Sheet>
  );
}
