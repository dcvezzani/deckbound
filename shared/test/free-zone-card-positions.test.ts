import { describe, it, expect } from 'vitest';
import { expandSetup, recordSetup, SetupContentSchema, type AnyAction } from '@vct/shared';
import { ALEX, SAM, setup, ctx, standardDeck } from './helpers.js';

const P = [
  { x: 0.5, y: 0 },
  { x: 0.4, y: 0.3 },
  { x: 0.6, y: 0.3 },
];

function table() {
  const { eng } = setup([SAM]);
  eng.dispatch({ type: 'zoneAdd', name: 'Pyramid', layout: 'free' }, ALEX.playerId, ctx());
  const free = Object.values(eng.state.zones).find((z) => z.name === 'Pyramid')!.id;
  return { eng, free };
}

describe('free-zone-card-positions', () => {
  it('sets, toggles and clears positions, each logged', () => {
    const { eng, free } = table();
    eng.dispatch({ type: 'zoneSlots', zone: free, slots: P }, ALEX.playerId, ctx());
    expect(eng.state.zones[free].slots).toEqual(P);
    expect(eng.state.log.at(-1)!.text).toBe('Alex set 3 card positions in Pyramid');
    eng.dispatch({ type: 'zoneSlots', zone: free, slotSnap: false }, ALEX.playerId, ctx());
    expect(eng.state.zones[free].slotSnap).toBe(false);
    expect(eng.state.log.at(-1)!.text).toBe('Alex turned position snapping off in Pyramid');
    eng.dispatch({ type: 'zoneSlots', zone: free, slotSnap: true }, ALEX.playerId, ctx());
    expect(eng.state.zones[free].slotSnap).toBeUndefined();
    eng.dispatch({ type: 'zoneSlots', zone: free, slots: null }, ALEX.playerId, ctx());
    expect(eng.state.zones[free].slots).toBeUndefined();
    expect(eng.state.log.at(-1)!.text).toBe('Alex cleared the card positions in Pyramid');
  });

  it('can be undone, and a zone leaving Free drops them', () => {
    const { eng, free } = table();
    eng.dispatch({ type: 'zoneSlots', zone: free, slots: P }, ALEX.playerId, ctx({ now: 1000 }));
    eng.dispatch({ type: 'zoneSlots', zone: free, slots: null }, ALEX.playerId, ctx({ now: 2000 }));
    eng.dispatch({ type: 'undo' }, ALEX.playerId, ctx({ now: 2500 }));
    expect(eng.state.zones[free].slots).toEqual(P);
    eng.dispatch({ type: 'zoneUpdate', zone: free, layout: 'spread' }, ALEX.playerId, ctx());
    expect(eng.state.zones[free].slots).toBeUndefined();
  });

  it('a saved setup keeps them, and dealt cards fill them in order', () => {
    const { eng, free } = table();
    eng.dispatch({ type: 'zoneSlots', zone: free, slots: P, slotSnap: false }, ALEX.playerId, ctx());
    const raw = recordSetup(eng.state, { name: 'Slots' });
    const pz = raw.zones.find((z) => z.name === 'Pyramid')!;
    expect(pz).toMatchObject({ slots: P, slotSnap: false });
    pz.down = 3;
    const c = SetupContentSchema.parse(raw);
    const seated = eng.state.seats.filter((x) => x.playerId);
    const r = expandSetup(c, {
      seats: seated.map((x) => ({ name: x.name })),
      deckSizes: Object.fromEntries(c.slots.map((sl) => [sl.id, 52])),
    });
    if (!r.ok) throw new Error(r.message);
    const a: AnyAction = {
      type: 'applySetup',
      setup: { id: 's', versionId: 'v', name: 'Slots' },
      decks: c.slots.map((sl) => ({ slot: sl.id, deck: { ...standardDeck(`td${sl.id}`), homeZoneId: '' } })),
      plan: r.plan,
    };
    eng.dispatch(a, ALEX.playerId, ctx());
    const z = Object.values(eng.state.zones).find((x) => x.name === 'Pyramid')!;
    expect(z.slots).toEqual(P);
    expect(z.slotSnap).toBe(false);
    expect(z.cards.map((id) => z.pos[id])).toEqual(P);
  });
});
