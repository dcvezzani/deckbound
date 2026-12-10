/**
 * full-view-actions: full view's Select button. A tap selects; a press and slide opens a ring of the card's
 * actions, dialled by the finger's direction from its centre. Released, the ring stays: tap an action, the centre
 * (the focused action) or outside (close).
 */
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { DIAL_LABELS, angleToIndex, ringCentre, sizeAt, slotAt, type DialAction } from './dial';

const OPEN_PX = 10;
const DEAD_PX = 24;

const reducedMotion = () =>
  typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const tick = () => {
  try {
    navigator.vibrate?.(8);
  } catch {
    /* unsupported */
  }
};

interface Ring {
  cx: number;
  cy: number;
  /** where the finger was when the ring opened: focus stays on Select until it moves from here */
  ox: number;
  oy: number;
  /** the finger has moved since the ring opened: from then on it points at an action */
  moved?: boolean;
  r: number;
  focus: number;
  down: boolean;
}

export function SelectDial({
  selected,
  actions,
  onToggle,
  onAct,
}: {
  selected: boolean;
  actions: DialAction[];
  onToggle: () => void;
  onAct: (a: DialAction) => void;
}) {
  const btn = useRef<HTMLButtonElement>(null);
  const start = useRef<{ x: number; y: number } | null>(null);
  const [ring, setRing] = useState<Ring | null>(null);
  const ringRef = useRef<Ring | null>(null);
  ringRef.current = ring;
  const close = () => setRing(null);
  useEffect(() => {
    if (!ring) return;
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && close();
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, [!!ring]);

  const dial = (x: number, y: number) => {
    const r = ringRef.current;
    if (!r) return;
    // the ring opens above the finger: wait for it to move, so the focus does not jump to the bottom action
    if (!r.moved && Math.hypot(x - r.ox, y - r.oy) < DEAD_PX) return;
    // then the action in the finger's direction from the ring's centre (the one under the finger) has the focus
    const dx = x - r.cx;
    const dy = y - r.cy;
    const next = { ...r, moved: true };
    if (Math.hypot(dx, dy) >= DEAD_PX) {
      const f = angleToIndex(dx, dy, actions.length);
      if (f !== r.focus) tick();
      next.focus = f;
    }
    if (next.focus !== r.focus || !r.moved) {
      ringRef.current = next;
      setRing(next);
    }
  };
  const act = (a: DialAction) => {
    close();
    onAct(a);
  };
  const reduced = reducedMotion();
  const n = actions.length;

  return (
    <>
      <button
        ref={btn}
        className="dk-fv-select dk-dial-btn"
        aria-pressed={selected}
        aria-haspopup="menu"
        aria-expanded={!!ring}
        title="Tap to select; press and slide for more"
        onPointerDown={(e) => {
          e.stopPropagation();
          if (e.button > 0) return;
          start.current = { x: e.clientX, y: e.clientY };
          btn.current?.setPointerCapture?.(e.pointerId);
        }}
        onPointerMove={(e) => {
          e.stopPropagation();
          const s = start.current;
          if (!s) return;
          if (!ringRef.current) {
            if (n < 2 || Math.hypot(e.clientX - s.x, e.clientY - s.y) < OPEN_PX) return;
            const b = btn.current!.getBoundingClientRect();
            const r = window.innerWidth >= 700 ? 120 : 96;
            const c = ringCentre({ x: b.left + b.width / 2, y: b.top + b.height / 2 }, r, {
              w: window.innerWidth,
              h: window.innerHeight,
            });
            tick();
            const opened = { cx: c.x, cy: c.y, ox: e.clientX, oy: e.clientY, r, focus: 0, down: true };
            ringRef.current = opened;
            setRing(opened);
          }
          dial(e.clientX, e.clientY);
        }}
        onPointerUp={(e) => {
          e.stopPropagation();
          const was = start.current;
          start.current = null;
          if (!was) return;
          if (ringRef.current) setRing({ ...ringRef.current, down: false });
          else onToggle();
        }}
        onPointerCancel={() => {
          start.current = null;
          if (ringRef.current) setRing({ ...ringRef.current, down: false });
        }}
        onClick={(e) => {
          // keyboard activation (a pointer press is handled above)
          if (e.detail === 0) onToggle();
        }}
      >
        {!actions.includes('select') ? 'Actions' : selected ? 'Selected ✓' : 'Select'}
      </button>
      {ring && (
        <div
          className={`dk-dial-layer${reduced ? ' reduced' : ''}`}
          data-testid="card-dial"
          onPointerDown={(e) => {
            e.stopPropagation();
            if (e.target === e.currentTarget) close();
          }}
          onPointerUp={(e) => e.stopPropagation()}
          onPointerMove={(e) => e.stopPropagation()}
        >
          <div
            className="dk-dial"
            role="menu"
            aria-label="Card actions"
            style={{ left: ring.cx, top: ring.cy, ['--r' as string]: `${ring.r}px` } as CSSProperties}
          >
            {actions.map((a, i) => {
              const p = slotAt(i, n, ring.r);
              const k = reduced ? 1 : sizeAt(i, ring.focus, n);
              return (
                <button
                  key={a}
                  role="menuitem"
                  className={`dk-dial-item${i === ring.focus ? ' focus' : ''}`}
                  data-focus={i === ring.focus || undefined}
                  style={{ transform: `translate(calc(-50% + ${p.x}px), calc(-50% + ${p.y}px)) scale(${k})` }}
                  onClick={() => act(a)}
                >
                  {DIAL_LABELS[a]}
                </button>
              );
            })}
            <button
              className="dk-dial-centre"
              aria-label={`Do ${DIAL_LABELS[actions[ring.focus]]}`}
              data-testid="dial-centre"
              onClick={() => act(actions[ring.focus])}
            >
              {DIAL_LABELS[actions[ring.focus]]}
            </button>
          </div>
        </div>
      )}
    </>
  );
}
