import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { startServer, api, Client, type TestServer } from './harness.js';

let srv: TestServer;
beforeAll(async () => {
  srv = await startServer({ rate: { perSecond: 500, burst: 500 } });
});
afterAll(async () => srv.stop());

describe('card-flight-looks: each player chooses how flying cards look', () => {
  it('defaults to landing; profile saves flip; /api/me and hello return it; others are unchanged', async () => {
    const a = await Client.connect(srv, 'Dave');
    const b = await Client.connect(srv, 'Juventa');
    expect((await api(srv, 'GET', '/api/me', undefined, a.token)).data.flightLook).toBe('landing');
    const r = await a.req({ t: 'profile', name: 'Dave', color: '#2255aa', flightLook: 'flip' });
    expect(r.flightLook).toBe('flip');
    expect((await api(srv, 'GET', '/api/me', undefined, a.token)).data.flightLook).toBe('flip');
    // stored: a fresh read from the database, and a new connection's hello
    expect(
      (srv.app.db.prepare('SELECT flight_look FROM players WHERE id = ?').get(a.id) as any).flight_look,
    ).toBe('flip');
    expect((await a.req({ t: 'hello', token: a.token })).flightLook).toBe('flip');
    // a rename without flightLook keeps it
    await a.req({ t: 'profile', name: 'David', color: '#2255aa' });
    expect((await api(srv, 'GET', '/api/me', undefined, a.token)).data.flightLook).toBe('flip');
    // not public, and nobody else's setting changes
    expect(JSON.stringify(srv.app.hub.presence())).not.toContain('flightLook');
    expect((await api(srv, 'GET', '/api/me', undefined, b.token)).data.flightLook).toBe('landing');
    expect(
      (await a.reqErr({ t: 'profile', name: 'David', color: '#2255aa', flightLook: 'spin' } as never)).code,
    ).toBe('BAD_MESSAGE');
    a.close();
    b.close();
  });
});
