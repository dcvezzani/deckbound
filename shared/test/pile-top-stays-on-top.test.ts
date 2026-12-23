import { describe, it, expect } from 'vitest';
import { ALEX, SAM, setup, ctx, hand } from './helpers.js';

function table() {
  const { eng, deckZone } = setup([SAM]);
  const add = (name: string, layout: 'pile' | 'spread' | 'free') => {
    eng.dispatch({ type: 'zoneAdd', name, layout }, ALEX.playerId, ctx());
    return Object.values(eng.state.zones).find((z) => z.name === name)!.id;
  };
  const move = (cards: string[], to: string, index?: number) =>
    eng.dispatch(
      { type: 'move', cards, to, ...(index === undefined ? {} : { index }) },
      ALEX.playerId,
      ctx(),
    );
  const z = (id: string) => eng.state.zones[id].cards;
  return { eng, deckZone, add, move, z };
}

describe('pile-top-stays-on-top', () => {
  it('a hand gathered onto a pile puts its last card on top, the one before it second', () => {
    const { eng, deckZone, add, move, z } = table();
    const stock = add('Stock', 'pile');
    const h = hand(eng.state, ALEX.playerId).id;
    const five = z(deckZone).slice(0, 5);
    move(five, h);
    expect(z(h)).toEqual(five);
    move([...z(h)], stock);
    expect(z(stock)).toEqual([...five].reverse());
  });

  it('a spread and a free zone stack their drawn-on-top card on top', () => {
    const { deckZone, add, move, z } = table();
    const [sp, fr, a, b] = [add('Row', 'spread'), add('Board', 'free'), add('A', 'pile'), add('B', 'pile')];
    const three = z(deckZone).slice(0, 3);
    move(three, sp);
    move([...z(sp)], a);
    expect(z(a)).toEqual([...three].reverse());
    const more = z(deckZone).slice(0, 3);
    move(more, fr);
    move([...z(fr)], b);
    expect(z(b)[0]).toBe(more[2]);
  });

  it('pile to pile keeps its order; pile to spread and single cards are unchanged', () => {
    const { deckZone, add, move, z } = table();
    const [a, sp] = [add('A', 'pile'), add('Row', 'spread')];
    const top3 = z(deckZone).slice(0, 3);
    move(top3, a);
    expect(z(a)).toEqual(top3);
    move([...z(a)], sp);
    expect(z(sp)).toEqual(top3);
    const one = z(deckZone)[0];
    move([one], a);
    expect(z(a)).toEqual([one]);
  });

  it('runs from different sources: each keeps its own top card above its other cards', () => {
    const { deckZone, add, move, z } = table();
    const [sp, a, dest] = [add('Row', 'spread'), add('A', 'pile'), add('Dest', 'pile')];
    const r = z(deckZone).slice(0, 2);
    move(r, sp);
    const p = z(deckZone).slice(0, 2);
    move(p, a);
    move([...r, ...p], dest);
    expect(z(dest)).toEqual([...p, r[1], r[0]]);
  });
});
