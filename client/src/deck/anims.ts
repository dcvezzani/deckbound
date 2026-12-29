/**
 * shuffle-animation, move-animations: plays the server's animation events on the Deckbound table. Each batch (a new
 * `anims.id` in the table store) runs once, after React has drawn the new state. Shuffles riffle; moves and deals
 * fly from where the cards were to where they are (or to a stand-in: an owner's chip, an area's tab).
 */
import { useLayoutEffect, useRef } from 'react';
import type { AnimView, CardView, FlightLook, TableDeckView, TableView } from '@vct/shared';
import { imageUrl } from '../lib/api';
import { findDef } from '../components/Card';
import { useApp } from '../store/app';
import { useTable } from '../store/table';
import { inkOn } from '../table/anim';
import { noteMoved } from './markers';

/** How long a riffle lasts, start to square. */
export const RIFFLE_MS = 700;
const LABEL_MS = 1200;

const reducedMotion = () =>
  typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

export function useTableAnims(view: TableView) {
  const anims = useTable((s) => s.anims);
  const last = useRef(anims.id);
  const before = useRef<Snapshot>(emptySnapshot());
  // move-animations: card, zone, chip and tab rects as they were just before each view change
  useLayoutEffect(() => {
    before.current = snapshot();
    return useTable.subscribe((s, prev) => {
      if (s.view !== prev.view) before.current = snapshot();
    });
  }, []);
  useLayoutEffect(() => {
    if (anims.id === last.current) return;
    last.current = anims.id;
    for (const a of anims.list) play(view, a, before.current);
    // (only a new batch plays: the view is read as it is now)
  }, [anims.id]);
}

function play(view: TableView, a: AnimView, prev: Snapshot) {
  if (a.kind === 'move' || a.kind === 'deal')
    return flyMoves(view, a, prev, { reduced: reducedMotion(), look: useApp.getState().flightLook });
  if (a.kind === 'roll') return tumble(a.zone, a.dice, { reduced: reducedMotion() });
  if (a.kind !== 'shuffle') return;
  const pile = document.querySelector<HTMLElement>(`[data-z="${CSS.escape(a.zone)}"] .dk-pile`);
  if (!pile) return; // in another area, or not a pile
  riffle(pile, { reduced: reducedMotion() });
  const seat =
    a.actor && a.actor !== view.me.playerId ? view.seats.find((s) => s.playerId === a.actor) : null;
  if (seat) actorLabel(pile, seat.name, seat.color);
}

/** dice-zones: the rolled dice tumble briefly where they lie (they already read their new values). */
export function tumble(zone: string, dice: string[], opts: { reduced?: boolean } = {}): void {
  if (opts.reduced) return;
  const box = document.querySelector<HTMLElement>(`[data-z="${CSS.escape(zone)}"]`);
  dice.forEach((id, i) => {
    const el = box?.querySelector<SVGElement>(`[data-die="${CSS.escape(id)}"] svg`);
    if (!el?.animate) return;
    const turn = i % 2 ? -1 : 1;
    el.animate(
      [
        { transform: `translateY(-14px) rotate(${-540 * turn}deg) scale(0.8)` },
        { transform: `translateY(0) rotate(${-90 * turn}deg) scale(1)`, offset: 0.6 },
        { transform: `translateY(-5px) rotate(${20 * turn}deg)`, offset: 0.8 },
        { transform: 'none' },
      ],
      { duration: 650 + (i % 4) * 60, easing: 'ease-out' },
    );
  });
}

/**
 * A riffle over a pile: copies of its top card split into two halves, lean in, drop back in alternating and square
 * up. Drawn in a layer that takes no taps; it removes itself. Nothing for an empty pile or with reduced motion.
 */
export function riffle(pile: HTMLElement, opts: { reduced?: boolean } = {}): HTMLElement | null {
  const top = pile.querySelector<HTMLElement>('[data-h]');
  if (!top || opts.reduced) return null;
  const r = top.getBoundingClientRect();
  const layer = document.createElement('div');
  layer.className = 'dk-riffle';
  layer.dataset.testid = 'riffle';
  layer.setAttribute('aria-hidden', 'true');
  Object.assign(layer.style, {
    left: `${r.left}px`,
    top: `${r.top}px`,
    width: `${r.width}px`,
    height: `${r.height}px`,
  });
  const n = 6;
  const shift = r.width * 0.55;
  const anims: Animation[] = [];
  for (let i = 0; i < n; i++) {
    const card = top.cloneNode(true) as HTMLElement;
    for (const el of [card, ...card.querySelectorAll<HTMLElement>('*')]) {
      for (const at of ['data-h', 'data-t', 'data-z', 'data-testid', 'id', 'aria-label'])
        el.removeAttribute(at);
    }
    card.classList.add('dk-riffle-card');
    layer.appendChild(card);
    // halves: even cards to the left, odd to the right; they drop back in alternating, bottom card first
    const side = i % 2 === 0 ? -1 : 1;
    const drop = 0.5 + (i / n) * 0.36;
    const lift = -(n - i) * 1.5;
    const k = card.animate?.(
      [
        { offset: 0, transform: 'translate(0, 0) rotate(0deg)' },
        { offset: 0.21, transform: `translate(${side * shift}px, ${lift}px) rotate(0deg)` },
        { offset: 0.5, transform: `translate(${side * shift}px, ${lift}px) rotate(${-side * 8}deg)` },
        {
          offset: drop,
          transform: `translate(${side * shift * 0.15}px, ${lift / 2}px) rotate(${-side * 3}deg)`,
        },
        { offset: Math.min(0.92, drop + 0.08), transform: 'translate(0, 0) rotate(0deg)' },
        { offset: 1, transform: 'translate(0, 0) rotate(0deg)' },
      ],
      { duration: RIFFLE_MS, easing: 'ease-in-out', fill: 'both' },
    );
    if (k) anims.push(k);
  }
  document.body.appendChild(layer);
  const done = () => layer.remove();
  if (anims.length) Promise.all(anims.map((k) => k.finished)).then(done, done);
  // (a fallback, should an animation never finish)
  setTimeout(done, RIFFLE_MS + 300);
  return layer;
}

/** Another player's name over the pile they shuffled, in their color, fading away. */
export function actorLabel(pile: HTMLElement, name: string, color: string): HTMLElement {
  const r = pile.getBoundingClientRect();
  const el = document.createElement('div');
  el.className = 'dk-anim-actor';
  el.dataset.testid = 'anim-actor';
  el.textContent = name;
  Object.assign(el.style, {
    left: `${r.left + r.width / 2}px`,
    top: `${Math.max(4, r.top - 26)}px`,
    background: color,
    color: inkOn(color),
  });
  document.body.appendChild(el);
  el.animate?.([{ opacity: 1 }, { opacity: 1, offset: 0.6 }, { opacity: 0 }], {
    duration: LABEL_MS,
    fill: 'both',
  });
  setTimeout(() => el.remove(), LABEL_MS);
  return el;
}

// ---------------------------------------------------------------------------------------------------------------
// move-animations

export const FLY_MS = 600;
const GLOW_MS = 900;
const EASE = 'cubic-bezier(.2,.8,.2,1)';
/** Cards in these are not the board: drag ghosts, the loupe, the lens, the fan, sheets, animation layers. */
const OFF_BOARD = '.dk-ghost, .dk-loupe, .dk-lens, .dk-fan, .dk-riffle, .dk-flight, [role="dialog"]';

export interface Rect {
  left: number;
  top: number;
  width: number;
  height: number;
}
export interface Snapshot {
  cards: Map<string, { rect: Rect; el: HTMLElement }>;
  zones: Map<string, Rect>;
  seats: Map<string, Rect>;
  areas: Map<string, Rect>;
}
const emptySnapshot = (): Snapshot => ({
  cards: new Map(),
  zones: new Map(),
  seats: new Map(),
  areas: new Map(),
});
const rectOf = (el: Element): Rect => {
  const r = el.getBoundingClientRect();
  return { left: r.left, top: r.top, width: r.width, height: r.height };
};
const shown = (r: Rect) => r.width > 0 && r.height > 0;

/** Where things are on screen now. Only areas other than the current one keep their tabs (a stand-in elsewhere). */
export function snapshot(): Snapshot {
  const s = emptySnapshot();
  for (const el of document.querySelectorAll<HTMLElement>('[data-h]')) {
    if (el.closest(OFF_BOARD)) continue;
    const r = rectOf(el);
    if (shown(r)) s.cards.set(el.dataset.h!, { rect: r, el });
  }
  for (const el of document.querySelectorAll<HTMLElement>('[data-z]')) {
    if (el.closest(OFF_BOARD)) continue;
    const r = rectOf(el);
    if (shown(r)) s.zones.set(el.dataset.z!, r);
  }
  for (const el of document.querySelectorAll<HTMLElement>('[data-seat]')) {
    const r = rectOf(el);
    if (shown(r)) s.seats.set(el.dataset.seat!, r);
  }
  for (const el of document.querySelectorAll<HTMLElement>('[data-area]')) {
    if (el.getAttribute('aria-pressed') === 'true') continue;
    const r = rectOf(el);
    if (shown(r)) s.areas.set(el.dataset.area!, r);
  }
  return s;
}

/**
 * What stands in for a zone: the zone itself when it is on screen; else, for a zone in another area, that area's
 * tab; else, for a player's zone (a hand), the player's chip. Undefined when none of them shows.
 */
export function standIn(
  view: Pick<TableView, 'zones' | 'areas'>,
  zoneId: string,
  at: Pick<Snapshot, 'zones' | 'seats' | 'areas'>,
): { rect: Rect; kind: 'zone' | 'area' | 'seat'; id: string } | undefined {
  const z = at.zones.get(zoneId);
  if (z) return { rect: z, kind: 'zone', id: zoneId };
  const zone = view.zones.find((x) => x.id === zoneId);
  if (!zone) return undefined;
  for (const a of view.areas) {
    if (!a.slots.includes(zone.id) && !(zone.group && a.slots.includes(zone.group))) continue;
    const r = at.areas.get(a.id);
    if (r) return { rect: r, kind: 'area', id: a.id };
  }
  const seat = zone.seatId ? at.seats.get(zone.seatId) : undefined;
  if (seat) return { rect: seat, kind: 'seat', id: zone.seatId! };
  return undefined;
}

/** Cards this player just dropped by hand: they are already where they land, so their move does not fly. */
const dropped = new Map<string, number>();
export function markDropped(hs: string[]) {
  const t = Date.now();
  for (const [h, at] of dropped) if (t - at > 5000) dropped.delete(h);
  for (const h of hs) dropped.set(h, t);
}

/** When each of n cards in a batch sets off (ms): close together, and all within about 400 ms. */
export function stagger(n: number): number[] {
  const gap = n > 1 ? Math.min(40, 400 / n) : 0;
  return Array.from({ length: n }, (_, i) => Math.round(i * gap));
}

const centre = (r: Rect) => ({ x: r.left + r.width / 2, y: r.top + r.height / 2 });

/**
 * Plays one move or deal: each card flies from its old place (or its source's stand-in) to its new place (or its
 * destination's stand-in). Another player's moves also show their name riding with the first card and a glow on
 * where the cards went; one's own show neither. With reduced motion: only the name and the glow.
 */
export function flyMoves(
  view: TableView,
  a: Extract<AnimView, { kind: 'move' | 'deal' }>,
  prev: Snapshot,
  opts: { reduced?: boolean; look?: FlightLook } = {},
) {
  const now = snapshot();
  const look = opts.look ?? 'landing';
  const seat =
    a.actor && a.actor !== view.me.playerId ? view.seats.find((s) => s.playerId === a.actor) : undefined;
  const delays = stagger(a.items.length);
  let tagged = false;
  const glowed = new Set<string>();
  const mine = !!a.actor && a.actor === view.me.playerId;
  // fading-player-markers: another player's move shows its markers for a while
  if (seat && a.kind === 'move') noteMoved(a.items.map((it) => it.toH));
  a.items.forEach((it, i) => {
    if (mine && (dropped.has(it.fromH ?? it.toH) || dropped.has(it.toH))) return;
    const old = prev.cards.get(it.fromH ?? it.toH) ?? prev.cards.get(it.toH);
    let start = old?.rect ?? standIn(view, it.from, prev)?.rect;
    const landed = document.querySelector<HTMLElement>(`[data-h="${CSS.escape(it.toH)}"]`);
    const landedRect = landed && !landed.closest(OFF_BOARD) ? rectOf(landed) : undefined;
    const dest = landedRect && shown(landedRect) ? undefined : standIn(view, it.to, now);
    const end = landedRect && shown(landedRect) ? landedRect : dest?.rect;
    if (seat) {
      // the glow: on the destination zone, else its stand-in
      glowPlace(it.to, dest, seat.color, glowed);
      // fading-player-markers: and on the zone the card left (or its stand-in: the mover's chip, an area's tab)
      if (it.from !== it.to) glowPlace(it.from, standIn(view, it.from, now), seat.color, glowed);
    }
    if (!end) return;
    // from a stand-in: a card-sized start at its middle
    if (start && !old)
      start = { ...end, left: centre(start).x - end.width / 2, top: centre(start).y - end.height / 2 };
    const moved =
      !!start &&
      (Math.abs(start.left - end.left) > 2 ||
        Math.abs(start.top - end.top) > 2 ||
        Math.abs(start.width - end.width) > 2);
    if (seat && !tagged) {
      tagged = true;
      nameTag(seat.name, seat.color, end, moved && !opts.reduced ? start! : undefined, delays[i]);
    }
    if (!moved || opts.reduced) return;
    // card-flight-looks: the card as it lands for this viewer (the new view has its back and whether its face shows)
    const card = cardIn(view, it.toH);
    const onScreen = !!landed && !!landedRect && shown(landedRect);
    const landing = onScreen ? landed! : card ? lookOf(card, view.decks) : undefined;
    if (look === 'landing') {
      if (onScreen) flip(landed!, start!, end, delays[i]);
      else flight(landing ?? old?.el, start!, end, delays[i]);
      return;
    }
    // Flip mid-flight: as it was (its back from a stand-in), turning halfway to how it lands
    const from = old?.el ?? (card ? lookOf({ ...card, known: false }, view.decks) : undefined);
    const turns = !!from && !!landing && showsFace(from) !== showsFace(landing);
    if (onScreen && !turns) return flip(landed!, start!, end, delays[i]);
    if (onScreen) hideUntilLanded(landed!, delays[i]);
    flight(from ?? landing, start!, end, delays[i], turns ? landing : undefined);
  });
}

/** Glows a zone, or the stand-in shown for it, once per batch. */
function glowPlace(
  zoneId: string,
  si: { kind: 'zone' | 'area' | 'seat'; id: string } | undefined,
  color: string,
  glowed: Set<string>,
) {
  const key = si && si.kind !== 'zone' ? `${si.kind}:${si.id}` : `zone:${zoneId}`;
  if (glowed.has(key)) return;
  glowed.add(key);
  const el =
    si?.kind === 'seat'
      ? document.querySelector<HTMLElement>(`[data-seat="${CSS.escape(si.id)}"]`)
      : si?.kind === 'area'
        ? document.querySelector<HTMLElement>(`[data-area="${CSS.escape(si.id)}"]`)
        : document.querySelector<HTMLElement>(`[data-z="${CSS.escape(zoneId)}"]`);
  if (el) glow(el, color);
}

/** FLIP: the landed card starts where it was and settles into place. */
function flip(el: HTMLElement, from: Rect, to: Rect, delay: number) {
  const a = centre(from);
  const b = centre(to);
  const k = from.width / (to.width || 1);
  el.animate?.(
    [
      { translate: `${a.x - b.x}px ${a.y - b.y}px`, scale: `${k}`, zIndex: 40 },
      { translate: '0 0', scale: '1', zIndex: 40 },
    ],
    { duration: FLY_MS, delay, easing: EASE, fill: 'backwards' },
  );
}

/** card-flight-looks: the card with this handle in the (new) view. */
export function cardIn(view: TableView, h: string): CardView | undefined {
  for (const z of view.zones) {
    const c = z.cards.find((x) => x.h === h);
    if (c) return c;
  }
  return undefined;
}

/** card-flight-looks: does this card element show a face (else a back)? */
export function showsFace(el: HTMLElement): boolean {
  return el.classList.contains('face') || !!el.querySelector('.card.face');
}

/**
 * card-flight-looks: a card element as this viewer sees it: its real back (the card's or its deck's; the striped back
 * only when there is no back image), or its front image when the face shows. A face without a front image (text or
 * made faces) falls back to the back here: callers prefer an on-screen element when there is one.
 */
export function lookOf(card: CardView, decks: TableDeckView[]): HTMLElement {
  const el = document.createElement('div');
  const front = findDef(decks, card)?.frontImageId;
  el.className = `card ${front ? 'face' : 'back'}`;
  const id = front || card.back;
  if (id) {
    const img = document.createElement('img');
    img.className = 'card-img';
    img.alt = '';
    img.src = imageUrl(id, true);
    el.appendChild(img);
  } else el.innerHTML = '<div class="gen-back"></div>';
  return el;
}

/** card-flight-looks: a landed card under a turning flight stays hidden until the flight arrives. */
function hideUntilLanded(el: HTMLElement, delay: number) {
  el.animate?.([{ opacity: 0 }, { opacity: 0 }], { duration: FLY_MS + delay });
}

/** A copy of the card (or a plain back) flying to a stand-in, shrinking and fading; it removes itself. card-flight-looks:
 * with `turnTo`, the copy has that look on its other side and turns halfway. */
export function flight(
  source: HTMLElement | undefined,
  from: Rect,
  to: Rect,
  delay = 0,
  turnTo?: HTMLElement,
): HTMLElement {
  const layer = document.createElement('div');
  layer.className = 'dk-flight';
  layer.dataset.testid = 'flight';
  layer.setAttribute('aria-hidden', 'true');
  Object.assign(layer.style, {
    left: `${from.left}px`,
    top: `${from.top}px`,
    width: `${from.width}px`,
    height: `${from.height}px`,
  });
  let card: HTMLElement;
  if (source) {
    card = clean(source.cloneNode(true) as HTMLElement);
  } else {
    card = document.createElement('div');
    card.className = 'card back';
    card.innerHTML = '<div class="gen-back"></div>';
  }
  card.classList.add('dk-flight-card');
  if (turnTo) {
    // two sides back to back, turning a half turn over the flight
    const other = clean(turnTo.cloneNode(true) as HTMLElement);
    other.classList.add('dk-flight-card', 'dk-flight-other');
    const turn = document.createElement('div');
    turn.className = 'dk-flight-turn';
    turn.dataset.testid = 'flight-turn';
    turn.append(card, other);
    layer.appendChild(turn);
    turn.animate?.([{ transform: 'rotateY(0deg)' }, { transform: 'rotateY(180deg)' }], {
      duration: FLY_MS,
      delay,
      easing: EASE,
      fill: 'both',
    });
  } else layer.appendChild(card);
  document.body.appendChild(layer);
  const a = centre(from);
  const b = centre(to);
  const k = Math.min(1, Math.max(0.3, to.width / (from.width || 1)));
  const k1 = layer.animate?.(
    [
      { transform: 'translate(0, 0) scale(1)', opacity: 1 },
      { transform: `translate(${b.x - a.x}px, ${b.y - a.y}px) scale(${k})`, opacity: 0.2 },
    ],
    { duration: FLY_MS, delay, easing: EASE, fill: 'both' },
  );
  const done = () => layer.remove();
  k1?.finished.then(done, done);
  setTimeout(done, FLY_MS + delay + 300);
  return layer;
}

/** The mover's name in their color, riding from where the card started to where it landed, then fading. */
export function nameTag(name: string, color: string, at: Rect, from?: Rect, delay = 0): HTMLElement {
  const el = document.createElement('div');
  el.className = 'dk-anim-actor dk-move-tag';
  el.dataset.testid = 'move-tag';
  el.textContent = name;
  Object.assign(el.style, {
    left: `${at.left + at.width / 2}px`,
    top: `${Math.max(4, at.top - 26)}px`,
    background: color,
    color: inkOn(color),
  });
  document.body.appendChild(el);
  const dx = from ? centre(from).x - centre(at).x : 0;
  const dy = from ? centre(from).y - centre(at).y : 0;
  const total = (from ? FLY_MS + delay : 0) + LABEL_MS;
  el.animate?.(
    [
      { translate: `${dx}px ${dy}px`, opacity: 1 },
      { translate: '0 0', opacity: 1, offset: from ? (FLY_MS + delay) / total : 0 },
      { translate: '0 0', opacity: 1, offset: 0.85 },
      { translate: '0 0', opacity: 0 },
    ],
    { duration: total, easing: 'ease-out', fill: 'both' },
  );
  setTimeout(() => el.remove(), total);
  return el;
}

/** A short glow in the mover's color on where the cards went. */
export function glow(el: HTMLElement, color: string) {
  el.dataset.glow = 'move';
  el.style.setProperty('--glow', color);
  el.classList.remove('dk-move-glow');
  void el.offsetWidth;
  el.classList.add('dk-move-glow');
  setTimeout(() => {
    el.classList.remove('dk-move-glow');
    delete el.dataset.glow;
  }, GLOW_MS);
}

/** A copy without handles, ids or labels, so it is never found as a card. */
function clean(card: HTMLElement): HTMLElement {
  for (const el of [card, ...card.querySelectorAll<HTMLElement>('*')])
    for (const at of ['data-h', 'data-t', 'data-z', 'data-testid', 'id', 'aria-label'])
      el.removeAttribute(at);
  return card;
}
