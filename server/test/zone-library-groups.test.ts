import { describe, expect, it } from 'vitest';
import { startServer, Client, api } from './harness.js';

describe('zone-library-groups on the server', () => {
  it('saves and lists a group; refuses a group of one', async () => {
    const srv = await startServer();
    const a = await Client.connect(srv, 'Alex');
    const zones = ['P1', 'P2'].map((name) => ({ name, layout: 'column', overlap: true }));
    const saved = await api(srv, 'POST', '/api/zones', { name: 'Players', def: { zones } }, a.token);
    expect(saved.status).toBe(200);
    const list = await api(srv, 'GET', '/api/zones', undefined, a.token);
    expect(list.data.zones[0].def.zones.map((z: any) => z.name)).toEqual(['P1', 'P2']);
    const bad = await api(srv, 'POST', '/api/zones', { name: 'One', def: { zones: [zones[0]] } }, a.token);
    expect(bad.status).toBe(400);
    a.close();
    await srv.stop();
  });
});
