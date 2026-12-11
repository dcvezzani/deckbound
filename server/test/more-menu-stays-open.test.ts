import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { startServer, Client, until, type TestServer } from './harness.js';
import { tableWith } from './fixtures.js';

let srv: TestServer;
beforeEach(async () => (srv = await startServer({ rate: { perSecond: 200, burst: 200 } })));
afterEach(async () => srv.stop());

const renamedIn = (c: Client, from: number) =>
  c.msgs.slice(from).flatMap((m) => (m.t === 'table.patch' && m.patch.renamed ? [m.patch.renamed] : []));

describe('more-menu-stays-open: the actor follows the cards they hide', () => {
  it('flip face down on the Table: the actor gets old to new handles; others get nothing; never after a shuffle', async () => {
    const a = await Client.connect(srv, 'Alex');
    const b = await Client.connect(srv, 'Sam');
    await tableWith(srv, a, [b]);
    const table = a.zone('Table').id;
    await a.act({ type: 'deal', zone: a.zone('Standard').id, count: 2, seats: [a.table!.me.seatId] });
    await until(() => a.myHand().cards.length === 2);
    await a.act({ type: 'move', cards: a.myHand().cards.map((c) => c.h), to: table, face: 'up' });
    await until(() => b.zone('Table').cards.length === 2);
    const [h1, h2] = a.zone('Table').cards.map((c) => c.h);

    let at = a.msgs.length;
    const bAt = b.msgs.length;
    await a.act({ type: 'flip', cards: [h1, h2] });
    await until(() => renamedIn(a, at).length > 0);
    const map = renamedIn(a, at)[0];
    expect(Object.keys(map).sort()).toEqual([h1, h2].sort());
    expect(a.zone('Table').cards.map((c) => c.h).sort()).toEqual(Object.values(map).sort());
    await until(() => !b.zone('Table').cards[0].faceUp);
    expect(renamedIn(b, bAt)).toEqual([]);

    // flip back face up (visible again: nothing renamed) and rotate face-down cards (renamed again)
    at = a.msgs.length;
    await a.act({ type: 'rotate', cards: Object.values(map), by: 1 });
    await until(() => renamedIn(a, at).length > 0);
    at = a.msgs.length;
    await a.act({ type: 'shuffle', zone: table });
    await a.act({ type: 'flip', cards: [a.zone('Table').cards[0].h] });
    // the flip turned a hidden card face up: nothing hidden, nothing to follow; the shuffle told nothing
    expect(renamedIn(a, at)).toEqual([]);
  });
});
