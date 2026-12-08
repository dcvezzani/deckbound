import { turnedFit } from '../table/rotation';
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import type { CardDef, CardView, TableView, ZoneView } from '@vct/shared';
import { CardFace, findDef } from '../components/Card';
import { MetaList } from '../pages/DeckEditor';
import { seatName, selHas, useDeck } from './store';
import { canSelect, focusCard, toggleCard } from './gestures';
import { jogIndex, momentumSteps, readFullViewMode, saveFullViewMode, stepIndex } from './handling';

export interface CardInfoModel {
  card: CardView;
  zone: ZoneView;
  /** Present only when the viewer can see the card's face. */
  def?: CardDef;
  /** "Copy 2 of 3" (visible cards only). */
  copy?: string;
  /** The deck name, when another loaded deck has a card of the same name. */
  deckName?: string;
  /** Where the card is: "Draw, card 7 of 40", "In Sam's hand", "In your hand". */
  where: string;
  faceDown: boolean;
}

/** What card info may show about a card handle, from the viewer's own view of the table. */
export function cardInfoModel(view: TableView, h: string): CardInfoModel | null {
  for (const zone of view.zones) {
    const i = zone.cards.findIndex((c) => c.h === h);
    if (i < 0) continue;
    const card = zone.cards[i];
    let where: string;
    if (zone.kind === 'hand')
      where = zone.seatId === view.me.seatId ? 'In your hand' : `In ${seatName(view, zone.seatId)}'s hand`;
    else {
      const name = zone.kind === 'player' ? `${seatName(view, zone.seatId)}'s ${zone.name}` : zone.name;
      where = `${name}, card ${i + 1} of ${zone.cards.length}`;
    }
    const def = card.known ? findDef(view.decks, card) : undefined;
    if (!def) return { card, zone, where, faceDown: !card.faceUp };
    const deck = view.decks.find((d) => d.id === card.deck);
    const ambiguous = view.decks.some((d) => d.id !== deck?.id && d.defs.some((x) => x.name === def.name));
    return {
      card,
      zone,
      def,
      copy:
        card.copyNo !== undefined && card.copyOf !== undefined
          ? `Copy ${card.copyNo} of ${card.copyOf}`
          : undefined,
      deckName: ambiguous ? deck?.name : undefined,
      where,
      faceDown: !card.faceUp,
    };
  }
  return null;
}

const EDGE = 16;
const TAP_SLOP = 10;
const vibrate = () => {
  try {
    navigator.vibrate?.(10);
  } catch {
    /* not supported */
  }
};

/** One press in full view: a tap, a jog (dragging sideways) or a press that only stops momentum. */
interface FvPress {
  x0: number;
  y0: number;
  start: number;
  jog: boolean;
  stepped: boolean;
  /** It stopped momentum: never a tap, never a step. */
  consumed: boolean;
  samples: { x: number; t: number }[];
}

/**
 * Full view: one card at a time, either the whole card filling the screen or a small thumbnail with its details;
 * drag sideways to jog through the cards of the same zone (a fast flick keeps them moving), tap the sides, or use the
 * arrows. The mode last used is remembered on this device.
 */
export function FullView({ view, h, onClose }: { view: TableView; h: string; onClose: () => void }) {
  const [mode, setModeState] = useState<'card' | 'details'>(readFullViewMode);
  const [cur, setCur] = useState(h);
  const press = useRef<FvPress | null>(null);
  const momentum = useRef(0);
  const m = cardInfoModel(view, cur);
  const cards = m?.zone.cards ?? [];
  const i = m ? cards.findIndex((c) => c.h === cur) : -1;
  // the latest zone order, for steps taken from timers and pointer handlers between renders
  const live = useRef({ cards, i });
  live.current = { cards, i };
  const show = (j: number) => {
    const { cards: cs, i: at } = live.current;
    if (j === at || !cs[j]) return false;
    live.current = { cards: cs, i: j };
    setCur(cs[j].h);
    vibrate();
    return true;
  };
  const stopMomentum = () => {
    const was = momentum.current !== 0;
    clearTimeout(momentum.current);
    momentum.current = 0;
    return was;
  };
  useEffect(() => () => void stopMomentum(), []);
  // after a fast flick the cards keep stepping, each step a little later, until the zone's end or a touch
  const startMomentum = (dir: 1 | -1, delays: number[]) => {
    const run = (k: number) => {
      if (k >= delays.length) return;
      momentum.current = window.setTimeout(() => {
        momentum.current = 0;
        const { cards: cs, i: at } = live.current;
        if (show(stepIndex(at, cs.length, dir))) run(k + 1);
      }, delays[k]);
    };
    run(0);
  };
  const setMode = (v: 'card' | 'details') => {
    setModeState(v);
    saveFullViewMode(v);
  };
  const step = (dir: 1 | -1) => {
    const { cards: cs, i: at } = live.current;
    if (at >= 0) show(stepIndex(at, cs.length, dir));
  };
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') step(1);
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') step(-1);
    };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  });
  // the table row follows: it rests on the card shown here, so leaving full view finds the row where it was left
  const zoneId = m?.zone.id;
  // full-view-select: the table's own selection
  const sel = useDeck((st) => st.sel);
  const selected = !!zoneId && selHas(sel, cur);
  // multi-zone-selection: the count covers every zone's picks
  const selCount = sel.items.length;
  const toggle = () => {
    if (zoneId) toggleCard(zoneId, live.current.cards[live.current.i]?.h ?? cur);
  };
  // a column moves through its cards up and down, the way it scrubs on the table
  const vertical = m?.zone.layout === 'column';
  // a column's details scroll when they overflow (and then a drag on them scrolls instead of jogging)
  const details = useRef<HTMLDivElement>(null);
  const [scrolls, setScrolls] = useState(false);
  useLayoutEffect(() => {
    const el = details.current;
    setScrolls(!!el && el.scrollHeight > el.clientHeight + 1);
  });
  useEffect(() => {
    if (zoneId) focusCard(zoneId, cur);
  }, [zoneId, cur]);
  // the card left its zone (or the zone went away): close
  useEffect(() => {
    if (!m) onClose();
  }, [m, onClose]);
  if (!m) return null;
  const w = Math.max(120, Math.min(window.innerWidth - 32, ((window.innerHeight - 176) * 2.5) / 3.5));
  const title = m.def ? m.def.name : 'Face-down card';
  return (
    <div
      className={`dk-fullview${vertical ? ' vertical' : ''}`}
      role="dialog"
      aria-label="Card full view"
      onPointerDown={(e) => {
        const stopped = stopMomentum();
        // a column's details that need scrolling scroll; everything else jogs
        if (!stopped && vertical && (e.target as Element).closest('.dk-fv-details.scrolls')) {
          press.current = null;
          return;
        }
        // presses at the screen's left and right edges belong to the browser (its back gesture)
        if (!stopped && (e.clientX <= EDGE || e.clientX >= window.innerWidth - EDGE)) {
          press.current = null;
          return;
        }
        press.current = {
          x0: e.clientX,
          y0: e.clientY,
          start: live.current.i,
          jog: false,
          stepped: false,
          consumed: stopped,
          samples: [{ x: vertical ? e.clientY : e.clientX, t: e.timeStamp }],
        };
      }}
      onPointerMove={(e) => {
        const p = press.current;
        if (!p || p.consumed) return;
        // along the zone's own axis: sideways for rows, up and down for a column
        const along = vertical ? e.clientY - p.y0 : e.clientX - p.x0;
        const across = vertical ? e.clientX - p.x0 : e.clientY - p.y0;
        if (!p.jog && Math.abs(along) > TAP_SLOP && Math.abs(along) > Math.abs(across)) p.jog = true;
        p.samples.push({ x: vertical ? e.clientY : e.clientX, t: e.timeStamp });
        while (p.samples.length > 2 && e.timeStamp - p.samples[0].t > 100) p.samples.shift();
        if (p.jog && show(jogIndex(p.start, along, live.current.cards.length))) p.stepped = true;
      }}
      onPointerCancel={() => {
        press.current = null;
      }}
      onPointerUp={(e) => {
        const p = press.current;
        press.current = null;
        if (!p || p.consumed) return;
        const dx = e.clientX - p.x0;
        const dy = e.clientY - p.y0;
        const along = vertical ? dy : dx;
        if (p.jog) {
          // release speed over the last ~100 ms
          const s0 = p.samples[0];
          const dt = e.timeStamp - s0.t;
          const v = dt > 0 ? ((vertical ? e.clientY : e.clientX) - s0.x) / dt : 0;
          const dir: 1 | -1 = (Math.abs(v) > 0 ? v : along) < 0 ? 1 : -1;
          if (!p.stepped && Math.abs(along) > 50) step(dir);
          const delays = momentumSteps(v);
          if (delays.length) startMomentum(dir, delays);
          return;
        }
        // a tap: the left or right third steps (the top or bottom third for a column), in Card mode only
        // (Details has text to tap and scroll)
        if (Math.abs(dx) > TAP_SLOP || Math.abs(dy) > TAP_SLOP || mode !== 'card') return;
        if ((e.target as Element).closest('button, a, input, select, textarea')) return;
        const pos = vertical ? e.clientY : e.clientX;
        const size = vertical ? window.innerHeight : window.innerWidth;
        if (pos < size / 3) step(-1);
        else if (pos > (size * 2) / 3) step(1);
        else toggle(); // full-view-select: the middle third selects or deselects
      }}
    >
      <div className="dk-fv-top">
        <div className="dk-fv-modes" role="group" aria-label="Show">
          <button aria-pressed={mode === 'card'} onClick={() => setMode('card')}>
            Card
          </button>
          <button aria-pressed={mode === 'details'} onClick={() => setMode('details')}>
            Details
          </button>
        </div>
        <span className="dk-fv-count">
          {i + 1} of {cards.length}
        </span>
        <button className="dk-fv-close" aria-label="Close full view" onClick={onClose}>
          ✕
        </button>
      </div>
      {mode === 'card' ? (
        <div className="dk-fv-card">
          <span
            data-testid="card-full"
            className={selected ? 'dk-fv-picked' : undefined}
            style={{ ['--card-w' as string]: `${w}px` } as CSSProperties}
          >
            {/* consistent-card-orientation: turned as on the table; a sideways card may use the screen's width */}
            <CardFace
              card={m.card}
              decks={view.decks}
              large
              turnFit={turnedFit(m.card.rot, w, window.innerWidth - 32)}
            />
          </span>
          {m.def ? (
            <p className="dk-fv-caption">{title}</p>
          ) : (
            <p className="dk-fv-caption" data-testid="hidden-info">
              {m.where}
            </p>
          )}
        </div>
      ) : (
        <div ref={details} className={`dk-fv-details${scrolls ? ' scrolls' : ''}`} data-testid="card-info">
          <div className="dk-fv-head">
            <button
              className={`dk-fv-thumb${selected ? ' dk-fv-picked' : ''}`}
              aria-label="Show the whole card"
              onClick={() => setMode('card')}
            >
              <CardFace card={m.card} decks={view.decks} turnFit={turnedFit(m.card.rot, 1)} />
            </button>
            <div>
              <h2>{title}</h2>
              {m.def && (
                <p className="dk-info-copy">
                  <strong data-testid="copy-of">{m.copy}</strong>
                  {m.deckName && <span className="muted"> · from {m.deckName}</span>}
                </p>
              )}
            </div>
          </div>
          {m.def ? (
            <>
              {m.def.description && <p className="dk-info-desc">{m.def.description}</p>}
              <MetaList def={m.def} />
              <p className="small-text muted">
                {m.where}
                {m.faceDown && ' · face down'}
              </p>
            </>
          ) : (
            <p data-testid="hidden-info">{m.where}</p>
          )}
        </div>
      )}
      <div className="dk-fv-nav">
        <button aria-label="Previous card" disabled={i <= 0} onClick={() => step(-1)}>
          {vertical ? '˄' : '‹'}
        </button>
        {zoneId && canSelect(zoneId) && (
          <button className="dk-fv-select" aria-pressed={selected} onClick={toggle}>
            {selected ? 'Selected ✓' : 'Select'}
          </button>
        )}
        <button aria-label="Next card" disabled={i >= cards.length - 1} onClick={() => step(1)}>
          {vertical ? '˅' : '›'}
        </button>
      </div>
      {selCount > 0 && (
        <p className="dk-fv-selcount" data-testid="fv-selected">
          {selCount} selected
        </p>
      )}
    </div>
  );
}
