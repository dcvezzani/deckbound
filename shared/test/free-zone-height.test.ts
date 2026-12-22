import { describe, it, expect } from 'vitest';
import { expandSetup, recordSetup, SetupContentSchema, type AnyAction } from '@vct/shared';
import { ALEX, SAM, setup, ctx, standardDeck } from './helpers.js';

function table() {
  const { eng } = setup([SAM]);
  eng.dispatch({ type: 'zoneAdd', name: 'Pyramid', layout: 'free' }, ALEX.playerId, ctx());
  const free = Object.values(eng.state.zones).find((z) => z.name === 'Pyramid')!.id;
  return { eng, free };
}

describe('free-zone-height', () => {
  it('resizes, clears, locks and unlocks, each logged', () => {
    const { eng, free } = table();
    eng.dispatch({ type: 'zoneHeight', zone: free, h: 2.456 }, ALEX.playerId, ctx());
    expect(eng.state.zones[free].h).toBe(2.46);
    expect(eng.state.log.at(-1)!.text).toBe('Alex resized Pyramid');
    eng.dispatch({ type: 'zoneHeight', zone: free, h: 3, lockH: true }, ALEX.playerId, ctx());
    expect(eng.state.zones[free]).toMatchObject({ h: 3, lockH: true });
    expect(eng.state.log.at(-1)!.text).toBe('Alex locked the height of Pyramid');
    eng.dispatch({ type: 'zoneHeight', zone: free, lockH: false }, ALEX.playerId, ctx());
    expect(eng.state.zones[free].lockH).toBeUndefined();
    expect(eng.state.zones[free].h).toBe(3);
    expect(eng.state.log.at(-1)!.text).toBe('Alex unlocked the height of Pyramid');
    eng.dispatch({ type: 'zoneHeight', zone: free, h: null }, ALEX.playerId, ctx());
    expect(eng.state.zones[free].h).toBeUndefined();
  });

  it('a resize can be undone', () => {
    const { eng, free } = table();
    eng.dispatch({ type: 'zoneHeight', zone: free, h: 2 }, ALEX.playerId, ctx({ now: 1000 }));
    eng.dispatch({ type: 'zoneHeight', zone: free, h: 4 }, ALEX.playerId, ctx({ now: 2000 }));
    eng.dispatch({ type: 'undo' }, ALEX.playerId, ctx({ now: 2500 }));
    expect(eng.state.zones[free].h).toBe(2);
  });

  it('only free zones have a height, and a zone leaving Free drops it', () => {
    const { eng, free } = table();
    eng.dispatch({ type: 'zoneAdd', name: 'Row', layout: 'spread' }, ALEX.playerId, ctx());
    const row = Object.values(eng.state.zones).find((z) => z.name === 'Row')!.id;
    expect(() => eng.dispatch({ type: 'zoneHeight', zone: row, h: 2 }, ALEX.playerId, ctx())).toThrow();
    eng.dispatch({ type: 'zoneHeight', zone: free, h: 2, lockH: true }, ALEX.playerId, ctx());
    eng.dispatch({ type: 'zoneUpdate', zone: free, layout: 'spread' }, ALEX.playerId, ctx());
    expect(eng.state.zones[free].h).toBeUndefined();
    expect(eng.state.zones[free].lockH).toBeUndefined();
  });

  it('a saved setup keeps the height and lock, and applying it restores them', () => {
    const { eng, free } = table();
    eng.dispatch({ type: 'zoneHeight', zone: free, h: 3.5, lockH: true }, ALEX.playerId, ctx());
    const c = SetupContentSchema.parse(recordSetup(eng.state, { name: 'Tall' }));
    expect(c.zones.find((z) => z.name === 'Pyramid')).toMatchObject({ h: 3.5, lockH: true });
    const seated = eng.state.seats.filter((x) => x.playerId);
    const r = expandSetup(c, {
      seats: seated.map((x) => ({ name: x.name })),
      deckSizes: Object.fromEntries(c.slots.map((sl) => [sl.id, 52])),
    });
    if (!r.ok) throw new Error(r.message);
    const a: AnyAction = {
      type: 'applySetup',
      setup: { id: 'set1', versionId: 'v1', name: 'Tall' },
      decks: c.slots.map((sl) => ({ slot: sl.id, deck: { ...standardDeck(`td${sl.id}`), homeZoneId: '' } })),
      plan: r.plan,
    };
    eng.dispatch(a, ALEX.playerId, ctx());
    const z = Object.values(eng.state.zones).find((x) => x.name === 'Pyramid')!;
    expect(z).toMatchObject({ h: 3.5, lockH: true });
  });
});
