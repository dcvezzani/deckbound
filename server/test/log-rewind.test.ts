import { describe, expect, it } from 'vitest';
import { startServer, Client, until } from './harness.js';
import { tableWith } from './fixtures.js';

describe('log-rewind on the server', () => {
  it('sends the kept states, goes back, and saves the result at once (nothing left to replay)', async () => {
    const srv = await startServer({ rate: { perSecond: 1000, burst: 1000 } });
    const a = await Client.connect(srv, 'Alex');
    const b = await Client.connect(srv, 'Sam');
    const tid = await tableWith(srv, a, [b]);
    const deck = a.zone('Standard').id;
    const table = a.zone('Table').id;
    await a.act({ type: 'deal', zone: deck, count: 3, seats: [a.table!.seats[0].id] });
    const mark = a.table!.log.at(-1)!.id;
    for (let i = 0; i < 3; i++)
      await a.act({ type: 'move', cards: [a.myHand().cards[0].h], to: table, face: 'up' });
    await until(() => (a.table!.rewindIds ?? []).length >= 4);
    expect(a.table!.rewindIds).toContain(mark);
    await a.act({ type: 'rewind', to: mark });
    await until(() => a.myHand().cards.length === 3);
    await until(() => b.table!.log.some((e) => e.text.startsWith('Alex went back to')));
    const left = srv.app.db
      .prepare('SELECT COUNT(*) AS n FROM table_actions WHERE table_id = ? AND action LIKE \'%"rewind"%\'')
      .get(tid) as { n: number };
    expect(left.n).toBe(0);
    a.close();
    b.close();
    await srv.stop();
  });
});
