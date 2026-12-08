/**
 * shuffle-animation: plays the server's animation events on the Deckbound table. Each batch (a new `anims.id` in the
 * table store) runs once, after React has drawn the new state. Only shuffles are animated for now.
 */
import { useLayoutEffect, useRef } from 'react';
import type { AnimView, TableView } from '@vct/shared';
import { useTable } from '../store/table';
import { inkOn } from '../table/anim';

/** How long a riffle lasts, start to square. */
export const RIFFLE_MS = 700;
const LABEL_MS = 1200;

const reducedMotion = () =>
  typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

export function useTableAnims(view: TableView) {
  const anims = useTable((s) => s.anims);
  const last = useRef(anims.id);
  useLayoutEffect(() => {
    if (anims.id === last.current) return;
    last.current = anims.id;
    for (const a of anims.list) play(view, a);
    // (only a new batch plays: the view is read as it is now)
  }, [anims.id]);
}

function play(view: TableView, a: AnimView) {
  if (a.kind !== 'shuffle') return;
  const pile = document.querySelector<HTMLElement>(`[data-z="${CSS.escape(a.zone)}"] .dk-pile`);
  if (!pile) return; // in another area, or not a pile
  riffle(pile, { reduced: reducedMotion() });
  const seat =
    a.actor && a.actor !== view.me.playerId ? view.seats.find((s) => s.playerId === a.actor) : null;
  if (seat) actorLabel(pile, seat.name, seat.color);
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
