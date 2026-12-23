import { describe, it, expect } from 'vitest';
import { ALEX, SAM, setup, ctx } from './helpers.js';

describe('keep-spots-on-zone-save', () => {
  it('saving with the same kind keeps spots; a new kind clears them', () => {
    const { eng, deckZone } = setup([SAM]);
    eng.dispatch({ type: 'zoneAdd', name: 'Pyramid', layout: 'free' }, ALEX.playerId, ctx());
    const free = Object.values(eng.state.zones).find((z) => z.name === 'Pyramid')!.id;
    const cards = eng.state.zones[deckZone].cards.slice(0, 2);
    eng.dispatch(
      {
        type: 'move',
        cards,
        to: free,
        positions: { [cards[0]]: { x: 0.2, y: 0.5 }, [cards[1]]: { x: 0.7, y: 1.5 } },
      },
      ALEX.playerId,
      ctx(),
    );
    const before = structuredClone(eng.state.zones[free].pos);
    eng.dispatch(
      { type: 'zoneUpdate', zone: free, name: 'Pyramid', layout: 'free', snap: 'grid' },
      ALEX.playerId,
      ctx(),
    );
    expect(eng.state.zones[free].pos).toEqual(before);
    eng.dispatch({ type: 'zoneUpdate', zone: free, layout: 'spread' }, ALEX.playerId, ctx());
    expect(eng.state.zones[free].pos).toEqual({});
  });
});
