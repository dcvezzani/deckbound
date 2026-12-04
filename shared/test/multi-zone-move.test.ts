import { describe, it, expect } from 'vitest';
import { ALEX, SAM, KIM, setup, hand, zoneByName, ctx } from './helpers.js';

describe('multi-zone-selection: one move from several zones', () => {
  it('per-card faces: hand cards played face up, others keep theirs; one undo puts all back', () => {
    const { eng, deckZone } = setup();
    eng.dispatch({ type: 'draw', zone: deckZone, count: 1, from: 'top' }, ALEX.playerId, ctx({ now: 0 }));
    const [h] = hand(eng.state, ALEX.playerId).cards;
    const [d] = eng.state.zones[deckZone].cards;
    const table = zoneByName(eng.state, 'Table').id;
    eng.dispatch(
      { type: 'move', cards: [d, h], to: table, faces: { [h]: 'up' } },
      ALEX.playerId,
      ctx({ now: 1000 }),
    );
    expect(eng.state.zones[table].cards).toEqual([d, h]);
    expect(eng.state.cards[h].faceUp).toBe(true);
    expect(eng.state.cards[d].faceUp).toBe(false);
    eng.dispatch({ type: 'undo' }, ALEX.playerId, ctx({ now: 2000 }));
    expect(eng.state.zones[table].cards).toEqual([]);
    expect(hand(eng.state, ALEX.playerId).cards).toEqual([h]);
    expect(eng.state.zones[deckZone].cards[0]).toBe(d);
  });

  it('taking from two hands and a shared zone: each owner is told, the log names no hidden card', () => {
    const { eng, deckZone } = setup([SAM, KIM]);
    eng.dispatch({ type: 'draw', zone: deckZone, count: 1, from: 'top' }, SAM.playerId, ctx());
    eng.dispatch({ type: 'draw', zone: deckZone, count: 1, from: 'top' }, KIM.playerId, ctx());
    const [s1] = hand(eng.state, SAM.playerId).cards;
    const [k1] = hand(eng.state, KIM.playerId).cards;
    const [d] = eng.state.zones[deckZone].cards;
    const name = (id: string) =>
      eng.state.decks.d1.defs.find((x) => x.id === eng.state.cards[id].defId)!.name;
    eng.dispatch(
      { type: 'move', cards: [s1, k1, d], to: hand(eng.state, ALEX.playerId).id },
      ALEX.playerId,
      ctx(),
    );
    expect(hand(eng.state, ALEX.playerId).cards).toEqual([s1, k1, d]);
    const e = eng.state.log.at(-1)!;
    expect(e.text).toBe("Alex moved 3 cards to their hand, taking from Sam's hand, Kim's hand");
    for (const id of [s1, k1, d]) expect(e.text).not.toContain(name(id));
    expect(e.privateText?.[SAM.playerId]).toBe(`Alex took ${name(s1)} from your hand`);
    expect(e.privateText?.[KIM.playerId]).toBe(`Alex took ${name(k1)} from your hand`);
    expect(e.privateText?.[ALEX.playerId]).toContain(name(s1));
    expect(e.announce).toBe(true);
  });
});
