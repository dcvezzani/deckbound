import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { startServer, Client, sleep, until, type TestServer } from './harness.js';
import { tableWith } from './fixtures.js';

let srv: TestServer;
beforeEach(async () => (srv = await startServer({ rate: { perSecond: 200, burst: 200 } })));
afterEach(async () => srv.stop());

describe('point-out', () => {
  it("broadcasts pointed cards with each viewer's own handles, a zone as is; one a second; never stored", async () => {
    const a = await Client.connect(srv, 'Alex');
    const b = await Client.connect(srv, 'Sam');
    const tid = await tableWith(srv, a, [b]);
    const table = a.zone('Table').id;
    await a.act({ type: 'deal', zone: a.zone('Standard').id, count: 2, seats: [a.table!.me.seatId] });
    await until(() => a.myHand().cards.length === 2);
    const h = a.myHand().cards[0].h;
    await a.act({ type: 'move', cards: [h], to: table, face: 'up' });
    await until(() => b.zone('Table').cards.length === 1);
    const mine = a.zone('Table').cards[0].h;
    const theirs = b.zone('Table').cards[0].h;

    const toSam = b.next((m) => m.t === 'table.point');
    const toMe = a.next((m) => m.t === 'table.point');
    await a.req({ t: 'table.point', tableId: tid, cards: [mine] });
    const color = a.table!.seats.find((s) => s.playerId === a.id)!.color;
    expect(await toSam).toEqual({ t: 'table.point', tableId: tid, playerId: a.id, color, handles: [theirs] });
    expect(((await toMe) as any).handles).toEqual([mine]);

    expect(await a.reqErr({ t: 'table.point', tableId: tid, zone: table })).toMatchObject({ code: 'SLOW_DOWN' });
    await sleep(1050);
    const z = b.next((m) => m.t === 'table.point');
    await a.req({ t: 'table.point', tableId: tid, zone: table });
    expect(await z).toMatchObject({ handles: [], zone: table });
    const row = srv.app.db.prepare('SELECT state FROM game_tables WHERE id = ?').get(tid) as { state: string };
    expect(row.state).not.toContain('point');
  });

  it("cards in one's own hand: the others get the hand to pulse; spectators cannot point", async () => {
    const a = await Client.connect(srv, 'Alex');
    const b = await Client.connect(srv, 'Sam');
    const c = await Client.connect(srv, 'Kim');
    const tid = await tableWith(srv, a, [b]);
    await c.req({ t: 'table.join', tableId: tid, spectate: true });
    await a.act({ type: 'deal', zone: a.zone('Standard').id, count: 2, seats: [a.table!.me.seatId] });
    await until(() => a.myHand().cards.length === 2);
    const toSam = b.next((m) => m.t === 'table.point');
    const toMe = a.next((m) => m.t === 'table.point');
    await a.req({ t: 'table.point', tableId: tid, cards: [a.myHand().cards[1].h] });
    expect(await toSam).toMatchObject({ hand: a.myHand().id });
    expect((await toMe) as any).not.toHaveProperty('hand');
    expect(await c.reqErr({ t: 'table.point', tableId: tid, zone: a.zone('Table').id })).toMatchObject({
      code: 'NOT_SEATED',
    });
    expect(await b.reqErr({ t: 'table.point', tableId: tid, cards: ['nope'] })).toMatchObject({ code: 'STALE' });
  });
});
