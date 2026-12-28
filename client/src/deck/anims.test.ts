import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  RIFFLE_MS,
  actorLabel,
  cardIn,
  flight,
  lookOf,
  nameTag,
  riffle,
  showsFace,
  stagger,
  standIn,
} from './anims';

// shuffle-animation: the riffle layer over a pile
function pile(withCard = true) {
  const el = document.createElement('div');
  el.className = 'dk-pile';
  if (withCard)
    el.innerHTML = '<div class="card" data-h="h1" data-t="card:h1" aria-label="Face-down card"></div>';
  document.body.appendChild(el);
  return el;
}

describe('riffle', () => {
  afterEach(() => {
    document.body.innerHTML = '';
    vi.useRealTimers();
  });

  it('draws six copies of the top card over the pile, without its handles, and removes itself', () => {
    vi.useFakeTimers();
    const layer = riffle(pile())!;
    expect(layer.dataset.testid).toBe('riffle');
    expect(layer.children).toHaveLength(6);
    expect(layer.querySelector('[data-h], [data-t], [aria-label]')).toBeNull();
    expect(document.querySelectorAll('[data-h]')).toHaveLength(1);
    vi.advanceTimersByTime(RIFFLE_MS + 300);
    expect(document.querySelector('.dk-riffle')).toBeNull();
  });

  it('draws nothing for an empty pile or with reduced motion', () => {
    expect(riffle(pile(false))).toBeNull();
    expect(riffle(pile(), { reduced: true })).toBeNull();
    expect(document.querySelector('.dk-riffle')).toBeNull();
  });

  it("labels another player's shuffle with their name in their color, then goes", () => {
    vi.useFakeTimers();
    const el = actorLabel(pile(), 'Dave', '#2255ee');
    expect(el.textContent).toBe('Dave');
    expect(el.style.color).toBe('rgb(255, 255, 255)');
    vi.advanceTimersByTime(1300);
    expect(document.querySelector('.dk-anim-actor')).toBeNull();
  });
});

// move-animations: the pure parts
describe('stand-ins and stagger', () => {
  const r = (left: number) => ({ left, top: 0, width: 10, height: 10 });
  const view = {
    zones: [
      { id: 'table', group: undefined, seatId: null },
      { id: 'heroes', group: undefined, seatId: null },
      { id: 'hand:s2', group: undefined, seatId: 's2' },
      { id: 'tab:s2', group: 'tab', seatId: 's2' },
    ],
    areas: [
      { id: 'main', name: 'Main', slots: ['table', 'tab'] },
      { id: 'chars', name: 'Characters', slots: ['heroes'] },
    ],
  } as unknown as Parameters<typeof standIn>[0];
  const at = (o: Partial<Record<'zones' | 'seats' | 'areas', [string, ReturnType<typeof r>][]>>) => ({
    zones: new Map(o.zones ?? []),
    seats: new Map(o.seats ?? []),
    areas: new Map(o.areas ?? []),
  });

  it('a zone on screen stands for itself', () => {
    expect(standIn(view, 'table', at({ zones: [['table', r(1)]] }))).toMatchObject({
      kind: 'zone',
      id: 'table',
    });
  });
  it("a zone in another area: that area's tab", () => {
    expect(standIn(view, 'heroes', at({ areas: [['chars', r(2)]] }))).toMatchObject({
      kind: 'area',
      id: 'chars',
    });
  });
  it("a hand off screen: its owner's chip; a per-player zone shown through its group's tab first", () => {
    expect(standIn(view, 'hand:s2', at({ seats: [['s2', r(3)]] }))).toMatchObject({ kind: 'seat', id: 's2' });
    expect(standIn(view, 'tab:s2', at({ seats: [['s2', r(3)]], areas: [['main', r(4)]] }))).toMatchObject({
      kind: 'area',
      id: 'main',
    });
  });
  it('nothing on screen: no stand-in', () => {
    expect(standIn(view, 'hand:s2', at({}))).toBeUndefined();
    expect(standIn(view, 'gone', at({}))).toBeUndefined();
  });
  it('batches set off close together and all within 400 ms', () => {
    expect(stagger(1)).toEqual([0]);
    expect(stagger(3)).toEqual([0, 40, 80]);
    const big = stagger(52);
    expect(big[51]).toBeLessThanOrEqual(400);
    expect(big[1]).toBeGreaterThan(0);
  });
  it('a flight copies the card without its handles and removes itself; the name tag goes too', () => {
    vi.useFakeTimers();
    const src = document.createElement('div');
    src.innerHTML = '<span data-h="x" aria-label="A">A</span>';
    const f = flight(src, r(0), r(100), 40);
    expect(f.dataset.testid).toBe('flight');
    expect(f.querySelector('[data-h], [aria-label]')).toBeNull();
    const t = nameTag('Sam', '#ffee00', r(100), r(0));
    expect(t.textContent).toBe('Sam');
    expect(t.style.color).toBe('rgb(17, 17, 17)');
    vi.advanceTimersByTime(3000);
    expect(document.querySelector('.dk-flight, .dk-move-tag')).toBeNull();
    vi.useRealTimers();
  });
});

describe('card-flight-looks', () => {
  const decks = [{ id: 'loot', defs: [{ id: 'ship', frontImageId: 'img_front' }] }] as never;
  const hidden = { h: 'h1', faceUp: false, known: false, back: 'img_back' } as never;
  const known = { h: 'h2', faceUp: true, known: true, deck: 'loot', def: 'ship', back: 'img_back' } as never;
  it('a hidden card looks like its real back; a known one like its front', () => {
    const b = lookOf(hidden, decks);
    expect(showsFace(b)).toBe(false);
    expect(b.querySelector('img')!.getAttribute('src')).toContain('img_back');
    expect(b.querySelector('.gen-back')).toBeNull();
    const f = lookOf(known, decks);
    expect(showsFace(f)).toBe(true);
    expect(f.querySelector('img')!.getAttribute('src')).toContain('img_front');
  });
  it('the striped back only for a card with no back image', () => {
    const b = lookOf({ h: 'h3', faceUp: false, known: false } as never, decks);
    expect(b.querySelector('.gen-back')).not.toBeNull();
  });
  it('finds a card in the new view, rendered or not', () => {
    const view = {
      zones: [
        { id: 'z', cards: [hidden] },
        { id: 'y', cards: [known] },
      ],
    } as never;
    expect(cardIn(view, 'h2')).toBe(known);
    expect(cardIn(view, 'nope')).toBeUndefined();
  });
  it('a turning flight has both looks back to back and removes itself', () => {
    vi.useFakeTimers();
    const r2 = (x: number) => ({ left: x, top: 0, width: 50, height: 70 });
    const f = flight(lookOf(known, decks), r2(0), r2(100), 0, lookOf(hidden, decks));
    const turn = f.querySelector<HTMLElement>('.dk-flight-turn')!;
    expect(turn.children).toHaveLength(2);
    expect(showsFace(turn.children[0] as HTMLElement)).toBe(true);
    expect(turn.children[1].classList.contains('dk-flight-other')).toBe(true);
    vi.advanceTimersByTime(3000);
    expect(document.querySelector('.dk-flight')).toBeNull();
    vi.useRealTimers();
  });
});
