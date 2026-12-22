import { describe, it, expect } from 'vitest';
import { expandSetup, recordSetup, SetupContentSchema, type AnyAction, type TableState } from '@vct/shared';
import { ALEX, SAM, setup, run, standardDeck } from './helpers.js';

const content = (zones: unknown[]) =>
  SetupContentSchema.parse({
    name: 'Spots',
    players: { min: 1, max: 4 },
    slots: [{ id: 's1', label: 'Deck', defaultDeckId: 'x' }],
    homes: { s1: 'stock' },
    zones: [{ key: 'stock', name: 'Stock', layout: 'pile' }, ...zones],
    hands: { count: 0 },
    counters: [],
  });
function apply(s: TableState, c: ReturnType<typeof content>): TableState {
  const seated = s.seats.filter((x) => x.playerId);
  const r = expandSetup(c, { seats: seated.map((x) => ({ name: x.name })), deckSizes: { s1: 52 } });
  if (!r.ok) throw new Error(r.message);
  const a: AnyAction = {
    type: 'applySetup',
    setup: { id: 'set1', versionId: 'v1', name: c.name },
    decks: [{ slot: 's1', deck: { ...standardDeck('tdS'), homeZoneId: '' } }],
    plan: r.plan,
  };
  return run(s, a, ALEX.playerId).state;
}
const zoneNamed = (s: TableState, n: string) => Object.values(s.zones).filter((z) => z.name === n);
const spotsOf = (s: TableState, n: string) => zoneNamed(s, n).map((z) => z.cards.map((c) => z.pos[c]));

describe('setup-free-zone-spots', () => {
  it('applying places cards on the recorded spots in order', () => {
    const { eng } = setup([SAM]);
    const spots = [
      { x: 0.5, y: 0 },
      { x: 0.4, y: 0.3 },
      { x: 0.6, y: 0.3 },
    ];
    const s = apply(eng.state, content([{ key: 'p', name: 'Pyramid', layout: 'free', down: 3, spots }]));
    expect(spotsOf(s, 'Pyramid')[0]).toEqual(spots);
  });

  it('cards beyond the spots fan out from the last one', () => {
    const { eng } = setup([SAM]);
    const s = apply(
      eng.state,
      content([
        {
          key: 'p',
          name: 'Pyramid',
          layout: 'free',
          down: 5,
          spots: [
            { x: 0.2, y: 0 },
            { x: 0.5, y: 1 },
          ],
        },
      ]),
    );
    const got = spotsOf(s, 'Pyramid')[0];
    expect(got.slice(0, 2)).toEqual([
      { x: 0.2, y: 0 },
      { x: 0.5, y: 1 },
    ]);
    expect(got[2].x).toBeCloseTo(0.53);
    expect(got[3].x).toBeCloseTo(0.56);
    expect(got[4].y).toBeCloseTo(1.03);
  });

  it('with no spots recorded the cards fan out instead of stacking', () => {
    const { eng } = setup([SAM]);
    const s = apply(eng.state, content([{ key: 'p', name: 'Pyramid', layout: 'free', down: 4 }]));
    const got = spotsOf(s, 'Pyramid')[0];
    expect(new Set(got.map((p) => `${p.x},${p.y}`)).size).toBe(4);
  });

  it('a per-seat free zone uses the spots for every copy', () => {
    const { eng } = setup([SAM]);
    const spots = [
      { x: 0.1, y: 0 },
      { x: 0.7, y: 0.5 },
    ];
    const s = apply(
      eng.state,
      content([{ key: 'm', name: '{name} board', layout: 'free', perSeat: true, up: 2, spots }]),
    );
    const copies = Object.values(s.zones).filter((z) => z.kind === 'player' && z.layout === 'free');
    expect(copies.length).toBe(2);
    for (const z of copies) expect(z.cards.map((c) => z.pos[c])).toEqual(spots);
  });

  it('saving records the spots, and applying the saved setup restores them', () => {
    const { eng } = setup([SAM]);
    const spots = [
      { x: 0.5, y: 0 },
      { x: 0.4, y: 0.3 },
      { x: 0.6, y: 0.3 },
      { x: 0.3, y: 2.5 },
    ];
    let s = apply(eng.state, content([{ key: 'p', name: 'Pyramid', layout: 'free', down: 4, spots }]));
    const saved = SetupContentSchema.parse(recordSetup(s, { name: 'Again' }));
    expect(saved.zones.find((z) => z.layout === 'free')!.spots).toEqual(spots);
    s = apply(s, saved);
    expect(spotsOf(s, 'Pyramid')[0]).toEqual(spots);
  });
});
