import { describe, it, expect } from 'vitest';
import { SavedDefSchema, isZoneGroup, type AnyAction, type ZoneDef } from '@vct/shared';
import { ALEX, SAM, setup, ctx } from './helpers.js';

const P: ZoneDef[] = [1, 2, 3].map((i) => ({
  name: `P${i}`,
  layout: 'column',
  overlap: true,
  ...(i === 1 ? { newRow: true } : {}),
}));

describe('zone-library-groups', () => {
  it('a saved definition is one zone or a group of two or more', () => {
    expect(isZoneGroup(SavedDefSchema.parse({ zones: P }))).toBe(true);
    expect(isZoneGroup(SavedDefSchema.parse(P[0]))).toBe(false);
    expect(() => SavedDefSchema.parse({ zones: [P[0]] })).toThrow();
  });

  it('adds the zones in order at the end of the area, empty, with their settings; one log line; one Undo', () => {
    const { eng } = setup([SAM]);
    const area = eng.state.areas[0].id;
    const before = eng.state.areas[0].slots.length;
    eng.dispatch(
      { type: 'zonesAdd', area, name: 'Players', zones: P } as AnyAction,
      ALEX.playerId,
      ctx({ now: 1000 }),
    );
    const slots = eng.state.areas[0].slots;
    expect(slots.length).toBe(before + 3);
    const added = slots.slice(-3).map((id) => eng.state.zones[id]);
    expect(added.map((z) => z.name)).toEqual(['P1', 'P2', 'P3']);
    expect(added.every((z) => z.layout === 'column' && z.overlap && z.cards.length === 0)).toBe(true);
    expect(added[0].newRow).toBe(true);
    expect(eng.state.log.at(-1)!.text).toBe('Alex added Players: 3 zones');
    eng.dispatch({ type: 'undo' }, ALEX.playerId, ctx({ now: 1500 }));
    expect(eng.state.areas[0].slots.length).toBe(before);
  });

  it('numbers names the table already has', () => {
    const { eng } = setup([SAM]);
    const area = eng.state.areas[0].id;
    eng.dispatch({ type: 'zonesAdd', area, name: 'Players', zones: P } as AnyAction, ALEX.playerId, ctx());
    eng.dispatch({ type: 'zonesAdd', area, name: 'Players', zones: P } as AnyAction, ALEX.playerId, ctx());
    const names = eng.state.areas[0].slots.slice(-3).map((id) => eng.state.zones[id].name);
    expect(names).toEqual(['P1 2', 'P2 2', 'P3 2']);
  });
});
