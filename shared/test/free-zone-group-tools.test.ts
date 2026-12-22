import { describe, it, expect } from 'vitest';
import { layerOrder } from '@vct/shared';
import { ALEX, SAM, setup, ctx } from './helpers.js';

function table() {
  const { eng, deckZone } = setup([SAM]);
  eng.dispatch({ type: 'zoneAdd', name: 'Pyramid', layout: 'free' }, ALEX.playerId, ctx());
  const free = Object.values(eng.state.zones).find((z) => z.name === 'Pyramid')!.id;
  const cards = eng.state.zones[deckZone].cards.slice(0, 3);
  eng.dispatch({ type: 'move', cards, to: free }, ALEX.playerId, ctx());
  return { eng, free, cards };
}

describe('free-zone-group-tools', () => {
  it('layerOrder gathers the picks at the front, back, top or bottom level', () => {
    const o = ['X', 'A', 'Y', 'B', 'Z', 'C', 'W'];
    const p = new Set(['A', 'B', 'C']);
    expect(layerOrder(o, p, 'front').join('')).toBe('XYZWABC');
    expect(layerOrder(o, p, 'back').join('')).toBe('ABCXYZW');
    expect(layerOrder(o, p, 'top').join('')).toBe('XYZABCW');
    expect(layerOrder(o, p, 'bottom').join('')).toBe('XABCYZW');
  });

  it('layerCards reorders the zone and logs it', () => {
    const { eng, free, cards } = table();
    eng.dispatch({ type: 'layerCards', cards: [cards[0]], to: 'front' }, ALEX.playerId, ctx());
    expect(eng.state.zones[free].cards.at(-1)).toBe(cards[0]);
    expect(eng.state.log.at(-1)!.text).toBe('Alex brought 1 card to the front in Pyramid');
    eng.dispatch({ type: 'layerCards', cards: [cards[0], cards[2]], to: 'bottom' }, ALEX.playerId, ctx());
    expect(eng.state.log.at(-1)!.text).toBe('Alex levelled 2 cards with the bottom in Pyramid');
  });

  it('positions may go below the base height', () => {
    const { eng, free, cards } = table();
    eng.dispatch({ type: 'arrangeCards', cards: [cards[0]], positions: { [cards[0]]: { x: 0.2, y: 2.5 } } }, ALEX.playerId, ctx());
    expect(eng.state.zones[free].pos[cards[0]].y).toBe(2.5);
  });

  it('back-to-back moves share one log line and one Undo', () => {
    const { eng, free, cards } = table();
    const start = { ...eng.state.zones[free].pos[cards[0]] };
    const logLen = eng.state.log.length;
    let x = start.x;
    for (let i = 0; i < 3; i++) {
      x += 0.01;
      eng.dispatch(
        { type: 'arrangeCards', cards: [cards[0]], positions: { [cards[0]]: { x, y: start.y } }, verb: 'moved' },
        ALEX.playerId,
        ctx({ now: 1000 + i * 100 }),
      );
    }
    expect(eng.state.log.length).toBe(logLen + 1);
    const last = eng.state.log.at(-1)!;
    expect(last.text).toBe('Alex moved 1 card in Pyramid');
    expect(last.replaces).toBeDefined();
    eng.dispatch({ type: 'undo' }, ALEX.playerId, ctx({ now: 1500 }));
    expect(eng.state.zones[free].pos[cards[0]]).toEqual(start);
  });

  it('a move after another kind of action starts a new line', () => {
    const { eng, cards } = table();
    eng.dispatch({ type: 'arrangeCards', cards: [cards[0]], positions: { [cards[0]]: { x: 0.3, y: 0.1 } }, verb: 'moved' }, ALEX.playerId, ctx());
    eng.dispatch({ type: 'flip', cards: [cards[1]] }, ALEX.playerId, ctx());
    eng.dispatch({ type: 'arrangeCards', cards: [cards[0]], positions: { [cards[0]]: { x: 0.31, y: 0.1 } }, verb: 'moved' }, ALEX.playerId, ctx());
    expect(eng.state.log.at(-1)!.replaces).toBeUndefined();
  });
});
