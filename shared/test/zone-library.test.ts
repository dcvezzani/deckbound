import { describe, it, expect } from 'vitest';
import { ActionSchema, ZoneDefSchema } from '@vct/shared';
import { ALEX, SAM, setup, ctx } from './helpers.js';

describe('zone-library: zoneAdd takes a whole saved definition', () => {
  it('a free zone arrives with its height, lock and positions, empty, in one logged action', () => {
    const { eng } = setup([SAM]);
    const def = ZoneDefSchema.parse({
      name: 'Pyramid',
      layout: 'free',
      h: 3,
      lockH: true,
      slots: [{ x: 0.5, y: 0 }],
      slotSnap: false,
    });
    const before = eng.state.log.length;
    eng.dispatch(ActionSchema.parse({ type: 'zoneAdd', ...def }), ALEX.playerId, ctx());
    const z = Object.values(eng.state.zones).find((x) => x.name === 'Pyramid')!;
    expect(z).toMatchObject({
      layout: 'free',
      h: 3,
      lockH: true,
      slots: [{ x: 0.5, y: 0 }],
      slotSnap: false,
      cards: [],
    });
    expect(eng.state.log.length).toBe(before + 1);
    expect(eng.state.log.at(-1)!.text).toMatch(/^Alex added Pyramid/);
  });

  it('fields a layout has no use for are dropped; a per-player text zone gives every copy its text', () => {
    const { eng } = setup([SAM]);
    eng.dispatch(
      { type: 'zoneAdd', name: 'Row', layout: 'spread', h: 3, slots: [{ x: 0.1, y: 0 }], text: 'x' },
      ALEX.playerId,
      ctx(),
    );
    const row = Object.values(eng.state.zones).find((x) => x.name === 'Row')!;
    expect(row.h).toBeUndefined();
    expect(row.slots).toBeUndefined();
    expect(row.text).toBeUndefined();
    eng.dispatch(
      { type: 'zoneAdd', name: 'Notes', layout: 'text', text: 'Round 1', perPlayer: true },
      ALEX.playerId,
      ctx(),
    );
    const copies = Object.values(eng.state.zones).filter((x) => x.name === 'Notes');
    expect(copies.length).toBe(2);
    for (const c of copies) expect(c.text).toBe('Round 1');
  });
});
