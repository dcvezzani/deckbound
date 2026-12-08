import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { startServer, Client, sleep, type TestServer } from './harness.js';
import { tableWith } from './fixtures.js';

let srv: TestServer;
beforeEach(async () => (srv = await startServer({ rate: { perSecond: 200, burst: 200 } })));
afterEach(async () => srv.stop());

describe('player-reactions', () => {
  it('a seated player reacts: room chat gets the emoji text with the reaction id', async () => {
    const a = await Client.connect(srv, 'Alex');
    const b = await Client.connect(srv, 'Sam');
    const tid = await tableWith(srv, a, [b], null);
    await b.req({ t: 'chat.react', tableId: tid, reaction: 'wow' });
    const m = (await a.wait((x) => x.t === 'chat.msg' && !!x.message.reaction)) as any;
    expect(m.message).toMatchObject({ channel: `table:${tid}`, playerId: b.id, reaction: 'wow', text: '\u{1F62E} Wow! Great play' });
    expect(srv.app.chat.history(`table:${tid}`, a.id).some((x) => x.text === '\u{1F62E} Wow! Great play')).toBe(true);
  });
  it('one per second; unknown reactions are refused by the schema', async () => {
    const a = await Client.connect(srv, 'Alex');
    const tid = await tableWith(srv, a, [], null);
    await a.req({ t: 'chat.react', tableId: tid, reaction: 'gg' });
    expect(await a.reqErr({ t: 'chat.react', tableId: tid, reaction: 'nice' })).toMatchObject({ code: 'SLOW_DOWN' });
    await sleep(1050);
    await a.req({ t: 'chat.react', tableId: tid, reaction: 'nice' });
    expect(await a.reqErr({ t: 'chat.react', tableId: tid, reaction: 'nope' } as any)).toBeTruthy();
  });
  it('spectators and host-muted players cannot react; a personal mute hides it', async () => {
    const a = await Client.connect(srv, 'Alex');
    const b = await Client.connect(srv, 'Sam');
    const c = await Client.connect(srv, 'Kim');
    const tid = await tableWith(srv, a, [b], null);
    await c.req({ t: 'table.join', tableId: tid, spectate: true });
    expect(await c.reqErr({ t: 'chat.react', tableId: tid, reaction: 'gg' })).toMatchObject({ code: 'NOT_SEATED' });
    await a.req({ t: 'chat.mute', playerId: b.id, muted: true });
    await b.req({ t: 'chat.react', tableId: tid, reaction: 'haha' });
    await c.wait((x) => x.t === 'chat.msg' && x.message.reaction === 'haha');
    expect(a.msgs.some((x) => x.t === 'chat.msg' && x.message.playerId === b.id)).toBe(false);
    await a.req({ t: 'chat.roomMute', tableId: tid, playerId: b.id, muted: true });
    await sleep(1050);
    expect(await b.reqErr({ t: 'chat.react', tableId: tid, reaction: 'gg' })).toMatchObject({ code: 'ROOM_MUTED' });
  });
});
