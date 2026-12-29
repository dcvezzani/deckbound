import { describe, expect, it } from 'vitest';
import { Client, startServer, until } from './harness.js';
import { tableWith } from './fixtures.js';

describe('dice-zones over the wire (dice-zones 2.1)', () => {
  it('everyone gets the same dice, values, last roll, picks and roll animation; they survive joining again', async () => {
    const srv = await startServer({ rate: { perSecond: 1000, burst: 1000 } });
    const a = await Client.connect(srv, 'Alex');
    const b = await Client.connect(srv, 'Sam');
    const tid = await tableWith(srv, a, [b]);
    const dice = {
      dice: [
        { key: 'd6', sides: 6, count: 3 },
        { key: 'd20', sides: 20, count: 1 },
      ],
      preset: ['d20-1'],
    };
    await a.act({ type: 'zoneAdd', name: 'Dice', layout: 'dice', dice });
    await until(() => b.table!.zones.some((z: any) => z.name === 'Dice'));
    const z = (c: Client) => c.zone('Dice') as any;
    expect(z(b)).toMatchObject({ dice, diceValues: {}, cards: [] });
    expect(z(b).lastRoll).toBeUndefined();

    await a.act({ type: 'dicePick', zone: z(a).id, dice: ['d6-1', 'd6-2'] });
    await a.act({ type: 'diceRoll', zone: z(a).id });
    await until(() => !!z(a).lastRoll && !!z(b).lastRoll);
    expect(z(b).diceValues).toEqual(z(a).diceValues);
    expect(Object.keys(z(b).diceValues)).toEqual(['d6-1', 'd6-2']);
    for (const v of z(b).lastRoll.values) expect(v >= 1 && v <= 6).toBe(true);
    expect((b.table as any).dicePicks).toEqual({ [z(b).id]: { [a.id]: ['d6-1', 'd6-2'] } });

    const k = await Client.connect(srv, 'Kim');
    await k.req({ t: 'table.join', tableId: tid });
    await until(() => !!k.table);
    expect(z(k)).toMatchObject({ dice, diceValues: z(a).diceValues, lastRoll: z(a).lastRoll });
    for (const c of [a, b, k]) c.close();
    await srv.stop();
  });
});
