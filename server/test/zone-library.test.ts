import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { startServer, api, newPlayer, type TestServer } from './harness.js';

let srv: TestServer;
let alex: { token: string };
let sam: { token: string };
beforeAll(async () => {
  srv = await startServer();
  alex = await newPlayer(srv, 'Alex');
  sam = await newPlayer(srv, 'Sam');
});
afterAll(async () => srv.stop());

const A = (m: string, u: string, b?: unknown) => api(srv, m, u, b, alex.token);
const S = (m: string, u: string, b?: unknown) => api(srv, m, u, b, sam.token);
const pyramid = {
  name: 'Pyramid',
  layout: 'free',
  h: 3,
  lockH: true,
  slots: [
    { x: 0.5, y: 0 },
    { x: 0.4, y: 0.3 },
  ],
};

describe('zone-library', () => {
  it('saves, lists, refuses a taken name unless replacing, renames and deletes; private to its owner', async () => {
    const r = await A('POST', '/api/zones', { name: 'Pyramid', def: pyramid });
    expect(r.status).toBe(200);
    expect(r.data).toMatchObject({ name: 'Pyramid', def: { layout: 'free', h: 3, lockH: true } });
    const id = r.data.id;
    expect((await A('GET', '/api/zones')).data.zones.map((z: { name: string }) => z.name)).toEqual([
      'Pyramid',
    ]);

    const again = await A('POST', '/api/zones', { name: 'Pyramid', def: { ...pyramid, h: 4 } });
    expect(again.status).toBe(409);
    expect(again.data.code).toBe('NAME_TAKEN');
    const replaced = await A('POST', '/api/zones', {
      name: 'Pyramid',
      def: { ...pyramid, h: 4 },
      replace: true,
    });
    expect(replaced.data).toMatchObject({ id, def: { h: 4 } });

    expect((await S('GET', '/api/zones')).data.zones).toEqual([]);
    expect((await S('PATCH', `/api/zones/${id}`, { name: 'Mine' })).status).toBe(404);
    expect((await S('DELETE', `/api/zones/${id}`)).status).toBe(404);

    await A('POST', '/api/zones', { name: 'Row', def: { name: 'Row', layout: 'spread' } });
    expect((await A('PATCH', `/api/zones/${id}`, { name: 'Row' })).status).toBe(409);
    expect((await A('PATCH', `/api/zones/${id}`, { name: 'Big pyramid' })).data.name).toBe('Big pyramid');
    expect((await A('DELETE', `/api/zones/${id}`)).status).toBe(200);
    expect((await A('GET', '/api/zones')).data.zones.map((z: { name: string }) => z.name)).toEqual(['Row']);
  });

  it('rejects a bad definition', async () => {
    const r = await A('POST', '/api/zones', { name: 'Bad', def: { name: 'Bad', layout: 'nope' } });
    expect(r.status).toBe(400);
  });
});
