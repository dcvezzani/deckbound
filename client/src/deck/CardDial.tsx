/**
 * full-view-actions: full view's Select button. A tap selects; a press and slide opens a ring of the card's
 * actions, dialled by the finger's direction from its centre. Released, the ring stays: tap an action, the centre
 * (the focused action) or outside (close). dial-stays-open: acting leaves it open (bar Select, Edit card and Clone
 * card), and a press inside it that slides dials it again.
 */
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import {
  DIAL_LABELS,
  angleToIndex,
  closesRing,
  insideRing,
  ringCentre,
  sizeAt,
  slotAt,
  type DialAction,
} from './dial';

const OPEN_PX = 10;
const DEAD_PX = 24;
/** dial-stays-open: a press inside the open ring that moves this far dials instead of tapping */
const SLIDE_PX = 8;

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
  /** dial-stays-open: the focused action, so the focus stays on it when the card's actions change */
  key?: string;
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
  return (
    <Dial
      actions={actions}
      label={(a) => DIAL_LABELS[a]}
      closes={closesRing}
      onTap={onToggle}
      onAct={onAct}
      className="dk-fv-select"
      home={actions.includes('select') ? 'select' : actions[0]}
      pressed={selected}
      title="Tap to select; press and slide for more"
      menuLabel="Card actions"
    >
      {!actions.includes('select') ? 'Actions' : selected ? 'Selected ✓' : 'Select'}
    </Dial>
  );
}

/**
 * fading-player-markers: a button whose tap does one thing and whose press-and-slide opens a ring of `actions`
 * (full view's Select, Info's Leave table).
 */
export function Dial<K extends string>({
  actions,
  label,
  closes,
  onTap,
  onAct,
  className,
  pressed,
  title,
  menuLabel,
  centred,
  home,
  children,
}: {
  /** dial-button-follows: the button's own action; the button starts on it and returns to it when it unmounts */
  home: K;
  /** centred-info-dial: the ring opens across the middle of the screen */
  centred?: boolean;
  actions: K[];
  label: (a: K) => string;
  /** the actions that hand over to something else and close the ring */
  closes: (a: K) => boolean;
  onTap: () => void;
  onAct: (a: K) => void;
  className: string;
  pressed?: boolean;
  title: string;
  menuLabel: string;
  /** what the button shows while its current action is `home` */
  children: ReactNode;
}) {
  // dial-button-follows: the button's current action follows the ring's focus and taps; closing keeps it.
  // It lives in this component, so it resets when full view or the panel closes. One a card does not offer
  // gives way to `home`.
  const [current, setCurrent] = useState<K>(home);
  const effective = effectiveAction(actions, current, home);
  const btn = useRef<HTMLButtonElement>(null);
  const start = useRef<{ x: number; y: number } | null>(null);
  const [ring, setRing] = useState<Ring | null>(null);
  const ringRef = useRef<Ring | null>(null);
  ringRef.current = ring;
  const close = () => setRing(null);
  // dial-stays-open: a press inside the open ring (a tap until it slides), and whether to swallow the click after a dial
  const press = useRef<{ x: number; y: number; dialling: boolean } | null>(null);
  const swallow = useRef(false);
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
      if (f !== focusOf(r)) tick();
      next.focus = f;
      next.key = actions[f];
      setCurrent(actions[f]);
    }
    if (next.focus !== r.focus || next.key !== r.key || !r.moved) {
      ringRef.current = next;
      setRing(next);
    }
  };
  const act = (a: K) => {
    setCurrent(a);
    // dial-stays-open: the ring stays for another go, focused on what was done
    if (closes(a)) close();
    else if (ringRef.current) {
      const i = actions.indexOf(a);
      const next = { ...ringRef.current, key: a, focus: i < 0 ? ringRef.current.focus : i };
      ringRef.current = next;
      setRing(next);
    }
    onAct(a);
  };
  /** the focused slot: the focused action's, wherever it now sits (a flip can add or remove Peek) */
  function focusOf(r: Ring) {
    const i = r.key ? (actions as string[]).indexOf(r.key) : -1;
    return i >= 0 ? i : Math.min(r.focus, actions.length - 1);
  }
  /** dial-button-follows: a tap does the button's current action */
  const tap = () => (effective === home ? onTap() : onAct(effective));
  const reduced = reducedMotion();
  const n = actions.length;
  const focus = ring ? focusOf(ring) : 0;

  return (
    <>
      <button
        ref={btn}
        className={`${className} dk-dial-btn`}
        aria-pressed={pressed}
        aria-haspopup="menu"
        aria-expanded={!!ring}
        title={title}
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
            const c = ringCentre(
              { x: b.left + b.width / 2, y: b.top + b.height / 2 },
              r,
              { w: window.innerWidth, h: window.innerHeight },
              undefined,
              undefined,
              centred,
            );
            tick();
            // dial-button-follows: the ring opens on the button's current action
            const at = Math.max(0, actions.indexOf(effective));
            const opened = {
              cx: c.x,
              cy: c.y,
              ox: e.clientX,
              oy: e.clientY,
              r,
              focus: at,
              key: effective,
              down: true,
            };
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
          else tap();
        }}
        onPointerCancel={() => {
          start.current = null;
          if (ringRef.current) setRing({ ...ringRef.current, down: false });
        }}
        onClick={(e) => {
          // keyboard activation (a pointer press is handled above)
          if (e.detail === 0) tap();
        }}
      >
        {effective === home ? children : label(effective)}
      </button>
      {ring && (
        <div
          className={`dk-dial-layer${reduced ? ' reduced' : ''}`}
          data-testid="card-dial"
          onPointerDown={(e) => {
            e.stopPropagation();
            swallow.current = false;
            // dial-stays-open: inside the ring a press taps or, once it slides, dials; outside it closes the ring
            if (!insideRing({ x: e.clientX, y: e.clientY }, ring)) return close();
            press.current = { x: e.clientX, y: e.clientY, dialling: false };
          }}
          onPointerMove={(e) => {
            e.stopPropagation();
            const p = press.current;
            if (!p) return;
            if (!p.dialling) {
              if (Math.hypot(e.clientX - p.x, e.clientY - p.y) < SLIDE_PX) return;
              p.dialling = true;
              // the whole slide is this layer's, wherever the finger goes
              (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
              const r = { ...ringRef.current!, moved: true, down: true };
              ringRef.current = r;
              setRing(r);
            }
            dial(e.clientX, e.clientY);
          }}
          onPointerUp={(e) => {
            e.stopPropagation();
            const p = press.current;
            press.current = null;
            if (p?.dialling) {
              // lifting keeps the focus; the click that follows a slide is not a tap
              swallow.current = true;
              if (ringRef.current) setRing({ ...ringRef.current, down: false });
            }
          }}
          onPointerCancel={() => {
            press.current = null;
          }}
          onClickCapture={(e) => {
            if (!swallow.current) return;
            swallow.current = false;
            e.stopPropagation();
            e.preventDefault();
          }}
        >
          <div
            className="dk-dial"
            role="menu"
            aria-label={menuLabel}
            style={{ left: ring.cx, top: ring.cy, ['--r' as string]: `${ring.r}px` } as CSSProperties}
          >
            {actions.map((a, i) => {
              const p = slotAt(i, n, ring.r);
              const k = reduced ? 1 : sizeAt(i, focus, n);
              return (
                <button
                  key={a}
                  role="menuitem"
                  className={`dk-dial-item${i === focus ? ' focus' : ''}`}
                  data-focus={i === focus || undefined}
                  style={{ transform: `translate(calc(-50% + ${p.x}px), calc(-50% + ${p.y}px)) scale(${k})` }}
                  onClick={() => act(a)}
                >
                  {label(a)}
                </button>
              );
            })}
            <button
              className="dk-dial-centre"
              aria-label={`Do ${label(actions[focus])}`}
              data-testid="dial-centre"
              onClick={() => act(actions[focus])}
            >
              {label(actions[focus])}
            </button>
          </div>
        </div>
      )}
    </>
  );
}

/** dial-button-follows: the button's action: its current one when the ring offers it, else its own. */
export function effectiveAction<K extends string>(actions: K[], current: K, home: K): K {
  return actions.includes(current) ? current : home;
}
