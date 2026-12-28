import { turnedFit } from '../table/rotation';
import { moverOf } from '../lib/mover';
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import type { CardDef, CardView, TableView, ZoneView } from '@vct/shared';
import { CardFace, findDef } from '../components/Card';
import { MetaList } from '../pages/DeckEditor';
import { seatName, selHas, useDeck } from './store';
import { canSelect, focusCard, toggleCard } from './gestures';
import { SelectDial } from './CardDial';
import { dialActions, type DialAction } from './dial';
import { MarkerPlacer } from './MarkerPlacer';
import { sendPoint } from './points';
import { followHandle, useTable } from '../store/table';
import { useApp } from '../store/app';
import { PrivateCardMaker, deletePrivateCard, savePrivateCard } from '../components/PrivateCards';
import {
  detailsScrolls,
  jogIndex,
  momentumSteps,
  readFullViewMode,
  saveFullViewMode,
  stepIndex,
  verticalSwipe,
} from './handling';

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

/**
 * One press in full view: a tap, a jog (dragging sideways), a swipe up or down, a drag that scrolls long details, or
 * a press that only stops momentum.
 */
interface FvPress {
  x0: number;
  y0: number;
  start: number;
  /** Locked once it moves past TAP_SLOP: sideways jogs, up or down swipes (or scrolls long details). */
  axis: 'jog' | 'swipe' | 'scroll' | null;
  stepped: boolean;
  /** It stopped momentum: never a tap, never a step. */
  consumed: boolean;
  /** The details' scroll position when the press began. */
  st0: number;
  samples: { x: number; y: number; t: number }[];
}

/**
 * Full view: one card at a time, either the whole card filling the screen or a small thumbnail with its details;
 * drag sideways to jog through the cards of the same zone (a fast flick keeps them moving), tap the sides, or use the
 * arrows. The mode last used is remembered on this device.
 */
export function FullView({ view, h, onClose }: { view: TableView; h: string; onClose: () => void }) {
  const [mode, setModeState] = useState<'card' | 'details'>(readFullViewMode);
  /** private-cards: the owner editing the shown card */
  const [editing, setEditing] = useState<CardDef | null>(null);
  /** clone-private-card-at-table: the maker makes a new card from the shown one's design */
  const [cloning, setCloning] = useState(false);
  // marker-placement: the placing screen is open
  const [placing, setPlacing] = useState(false);
  const [shown, setCur] = useState(h);
  // more-menu-stays-open: a card I flip face down gets a fresh handle, and I am told it: follow the card
  const cur = followHandle(shown);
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
  // full-view-swipes: up goes from Card to Details; down goes back from Details to Card, and from Card closes
  const up = () => mode === 'card' && setMode('details');
  const down = () => (mode === 'details' ? setMode('card') : onClose());
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (editing) return; // the card maker has the keys
      if (placing) {
        if (e.key === 'Escape') setPlacing(false);
        return;
      }
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowDown') down();
      else if (e.key === 'ArrowRight') step(1);
      else if (e.key === 'ArrowLeft') step(-1);
      else if (e.key === 'ArrowUp') up();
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
  // full-view-swipes: the card or details follow a swipe down and fade, and spring back when it falls short
  const body = () => dialog.current?.querySelector<HTMLElement>('.dk-fv-card, .dk-fv-details') ?? null;
  const follow = (dy: number | null) => {
    const el = body();
    if (!el) return;
    el.style.transition = dy === null ? 'transform 150ms ease-out, opacity 150ms ease-out' : 'none';
    el.style.transform = dy ? `translateY(${dy}px)` : '';
    el.style.opacity = dy ? String(Math.max(0.3, 1 - dy / 400)) : '';
  };
  const dialog = useRef<HTMLDivElement>(null);
  // long details scroll by dragging (full view keeps every touch gesture to itself)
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
  const deckOf = view.decks.find((d) => d.id === m.card.deck);
  const canEdit = !!m.def?.custom && !!deckOf?.private && deckOf.ownerId === view.me.playerId;
  const actions = dialActions(view, m.card, m.zone, {
    canSelect: !!zoneId && canSelect(zoneId),
    canEdit,
    canMark: !!deckOf,
  });
  const doAction = (a: DialAction) => {
    const cards = [m.card.h];
    const send = useTable.getState().send;
    if (a === 'select') toggle();
    else if (a === 'flip') void send({ type: 'flip', cards });
    else if (a === 'rotate') void send({ type: 'rotate', cards, by: 1 });
    else if (a === 'point') sendPoint({ cards });
    else if (a === 'show') void send({ type: 'show', cards, to: 'all' });
    else if (a === 'hide') void send({ type: 'unshow', cards });
    else if (a === 'peek') void send({ type: 'peek', cards });
    else if (a === 'marker') setPlacing(true);
    else if ((a === 'edit' || a === 'clone') && m.def) {
      setCloning(a === 'clone');
      setEditing(m.def);
    } else if (a === 'delete' && m.def) void removeCard(m.def);
  };
  // delete-private-card-at-table: once deleted, full view moves to the next card in the zone, or closes
  const removeCard = async (def: CardDef) => {
    try {
      // step on before the card leaves, so the table's update never finds full view on a missing card
      await deletePrivateCard(def, () => {
        const { cards: cs, i: at } = live.current;
        const next = cs[at + 1] ?? cs[at - 1];
        if (next) setCur(next.h);
        else onClose();
      });
    } catch (e) {
      useApp.getState().toast((e as Error).message, 'error');
    }
  };
  const w = Math.max(120, Math.min(window.innerWidth - 32, ((window.innerHeight - 176) * 2.5) / 3.5));
  const title = m.def ? m.def.name : 'Face-down card';
  return (
    <div
      ref={dialog}
      className="dk-fullview"
      role="dialog"
      aria-label="Card full view"
      onPointerDown={(e) => {
        const stopped = stopMomentum();
        // presses at the screen's left and right edges belong to the browser (its back gesture)
        if (!stopped && (e.clientX <= EDGE || e.clientX >= window.innerWidth - EDGE)) {
          press.current = null;
          return;
        }
        press.current = {
          x0: e.clientX,
          y0: e.clientY,
          start: live.current.i,
          axis: null,
          stepped: false,
          consumed: stopped,
          st0: details.current?.scrollTop ?? 0,
          samples: [{ x: e.clientX, y: e.clientY, t: e.timeStamp }],
        };
      }}
      onPointerMove={(e) => {
        const p = press.current;
        if (!p || p.consumed) return;
        const dx = e.clientX - p.x0;
        const dy = e.clientY - p.y0;
        // full-view-swipes: the first clear movement picks the gesture; sideways jogs in every zone
        if (!p.axis && Math.max(Math.abs(dx), Math.abs(dy)) > TAP_SLOP) {
          if (Math.abs(dx) >= Math.abs(dy)) p.axis = 'jog';
          else {
            const onText = !!(e.target as Element).closest('.dk-fv-details');
            p.axis = onText && detailsScrolls(dy > 0 ? 'down' : 'up', details.current) ? 'scroll' : 'swipe';
          }
        }
        p.samples.push({ x: e.clientX, y: e.clientY, t: e.timeStamp });
        while (p.samples.length > 2 && e.timeStamp - p.samples[0].t > 100) p.samples.shift();
        if (p.axis === 'jog' && show(jogIndex(p.start, dx, live.current.cards.length))) p.stepped = true;
        else if (p.axis === 'scroll' && details.current) details.current.scrollTop = p.st0 - dy;
        else if (p.axis === 'swipe') follow(dy > 0 ? dy : null);
      }}
      onPointerCancel={() => {
        if (press.current?.axis === 'swipe') follow(null);
        press.current = null;
      }}
      onPointerUp={(e) => {
        const p = press.current;
        press.current = null;
        if (!p || p.consumed) return;
        const dx = e.clientX - p.x0;
        const dy = e.clientY - p.y0;
        // release speed over the last ~100 ms
        const s0 = p.samples[0];
        const dt = e.timeStamp - s0.t;
        if (p.axis === 'jog') {
          const v = dt > 0 ? (e.clientX - s0.x) / dt : 0;
          const dir: 1 | -1 = (Math.abs(v) > 0 ? v : dx) < 0 ? 1 : -1;
          if (!p.stepped && Math.abs(dx) > 50) step(dir);
          const delays = momentumSteps(v);
          if (delays.length) startMomentum(dir, delays);
          return;
        }
        if (p.axis === 'swipe') {
          const swipe = verticalSwipe(dy, dt > 0 ? (e.clientY - s0.y) / dt : 0);
          if (swipe === 'down' && mode === 'card') return onClose();
          follow(null);
          if (swipe === 'down') down();
          else if (swipe === 'up') up();
          return;
        }
        if (p.axis) return;
        // a tap: the left or right third steps, in Card mode only (Details has text to tap and scroll)
        if (Math.abs(dx) > TAP_SLOP || Math.abs(dy) > TAP_SLOP || mode !== 'card') return;
        if ((e.target as Element).closest('button, a, input, select, textarea')) return;
        const pos = e.clientX;
        const size = window.innerWidth;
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
              mover={m.zone.layout === 'pile' ? undefined : moverOf(view, m.card)}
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
          ‹
        </button>
        {/* full-view-actions: a tap selects; a press and slide opens the card's actions */}
        {actions.length > 0 && (actions.includes('select') || actions.length > 1) && (
          <SelectDial
            selected={selected}
            actions={actions}
            onToggle={() => actions.includes('select') && toggle()}
            onAct={doAction}
          />
        )}
        <button aria-label="Next card" disabled={i >= cards.length - 1} onClick={() => step(1)}>
          ›
        </button>
      </div>
      {selCount > 0 && (
        <p className="dk-fv-selcount" data-testid="fv-selected">
          {selCount} selected
        </p>
      )}
      {placing && deckOf && (
        <MarkerPlacer
          view={view}
          card={m.card}
          deck={deckOf}
          width={Math.max(120, Math.min(window.innerWidth - 48, ((window.innerHeight - 240) * 2.5) / 3.5))}
          onClose={() => setPlacing(false)}
        />
      )}
      {editing?.custom && (
        // full view's own swipes and taps stay out of the card maker
        <div
          onPointerDown={(e) => e.stopPropagation()}
          onPointerMove={(e) => e.stopPropagation()}
          onPointerUp={(e) => e.stopPropagation()}
          onClick={(e) => e.stopPropagation()}
        >
          <PrivateCardMaker
            initial={editing.custom}
            title={cloning ? 'Clone card' : undefined}
            table={view}
            onClose={() => setEditing(null)}
            // a clone is saved as a new card (no id); nothing is made until Save
            onSave={(face) => savePrivateCard(face, cloning ? undefined : editing.id)}
          />
        </div>
      )}
    </div>
  );
}
