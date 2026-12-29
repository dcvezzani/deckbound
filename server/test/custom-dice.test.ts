import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { startServer, api, newPlayer, type TestServer } from './harness.js';
import { miniContent } from './fixtures.js';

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
const def = {
  sides: 6,
  color: '#112233',
  glyph: '#ffffff',
  faces: {
    1: { kind: 'icon', icon: 'heart', name: 'Heart', value: 2 },
    2: { kind: 'number', value: 2 },
    9: { kind: 'number', value: 1 },
  },
};

describe('custom-dice: My dice (custom-dice 2.1)', () => {
  it('keeps side colors in designs, saved zones and setups (die-side-colors 1.2)', async () => {
    const faces = {
      1: { kind: 'icon', icon: 'skull', name: 'Skull', glyph: '#e03020' },
      6: { kind: 'number', value: 6, color: '#ffd700' },
    };
    const d = (await A('POST', '/api/dice', { name: 'Side colors', def: { ...def, faces } })).data;
    expect(d.def.faces).toEqual(faces);
    const dice = { dice: [{ key: 'x1', sides: 6, count: 1, design: { name: 'Side colors', faces } }] };
    const z = await A('POST', '/api/zones', { name: 'Colored', def: { name: 'Colored', layout: 'dice', dice } });
    expect(z.status).toBe(200);
    const zones = (await A('GET', '/api/zones')).data.zones;
    expect(zones.find((x: { id: string }) => x.id === z.data.id).def.dice).toEqual(dice);
    const s = (await A('POST', '/api/setups', { name: 'Colored' })).data;
    const base = miniContent('Colored');
    const content = { ...base, zones: [...base.zones, { key: 'dice', name: 'Dice', layout: 'dice', down: 0, up: 0, dice }] };
    const saved = await A('POST', `/api/setups/${s.id}/save`, { content });
    expect(saved.data.content.zones.at(-1).dice).toEqual(dice);
    await A('DELETE', `/api/dice/${d.id}`);
    await A('DELETE', `/api/zones/${z.data.id}`);
  });

  it('creates, edits, copies and deletes; names are unique per player; private', async () => {
    const r = await A('POST', '/api/dice', { name: ' House die ', def });
    expect(r.status).toBe(200);
    // plain and missing sides are not stored
    expect(r.data).toMatchObject({ name: 'House die', def: { ...def, faces: { 1: def.faces[1] } } });
    expect(Object.keys(r.data.def.faces)).toEqual(['1']);
    expect((await A('POST', '/api/dice', { name: 'House die', def })).data.code).toBe('NAME_TAKEN');
    const copy = (await A('POST', '/api/dice', { name: 'House die copy', def: r.data.def })).data;
    expect((await A('PUT', `/api/dice/${copy.id}`, { name: 'House die', def })).status).toBe(409);
    expect(
      (await A('PUT', `/api/dice/${copy.id}`, { name: 'Big', def: { ...def, sides: 100 } })).data,
    ).toMatchObject({ name: 'Big', def: { sides: 100 } });
    expect((await A('GET', '/api/dice')).data.dice.map((d: { name: string }) => d.name)).toEqual([
      'Big',
      'House die',
    ]);

    expect((await S('GET', '/api/dice')).data.dice).toEqual([]);
    expect((await S('PUT', `/api/dice/${copy.id}`, { name: 'Mine', def })).status).toBe(404);
    expect((await S('DELETE', `/api/dice/${copy.id}`)).status).toBe(404);
    expect((await S('POST', '/api/dice', { name: 'House die', def })).status).toBe(200);
    expect((await api(srv, 'GET', '/api/dice')).status).toBe(401);
    expect((await A('DELETE', `/api/dice/${copy.id}`)).status).toBe(200);
    expect((await A('GET', '/api/dice')).data.dice).toHaveLength(1);
    expect((await A('POST', '/api/dice', { name: 'Bad', def: { ...def, sides: 1 } })).status).toBe(400);
  });

  it('saved zones and setups stored with counts are served as dice entries', async () => {
    const now = { dice: [{ key: 'd6', sides: 6, count: 2 }], preset: ['d6-1'] };
    const old = JSON.stringify({
      name: 'Dice',
      layout: 'dice',
      dice: { counts: { d6: 2 }, preset: ['d6-1'] },
    });
    const z = (
      await A('POST', '/api/zones', { name: 'Dice', def: { name: 'Dice', layout: 'dice', dice: now } })
    ).data;
    srv.app.db.prepare('UPDATE saved_zones SET def_json = ? WHERE id = ?').run(old, z.id);
    expect((await A('GET', '/api/zones')).data.zones[0].def.dice).toEqual(now);

    const s = (await A('POST', '/api/setups', { name: 'Dicey' })).data;
    const base = miniContent('Dicey');
    const content = {
      ...base,
      zones: [...base.zones, { key: 'dice', name: 'Dice', layout: 'dice', down: 0, up: 0, dice: now }],
    };
    expect((await A('POST', `/api/setups/${s.id}/save`, { content })).status).toBe(200);
    const rows = srv.app.db
      .prepare('SELECT id, content FROM setup_versions WHERE setup_id = ?')
      .all(s.id) as { id: string; content: string }[];
    for (const r of rows) {
      const c = JSON.parse(r.content);
      for (const x of c.zones ?? []) if (x.dice) x.dice = { counts: { d6: 2 }, preset: ['d6-1'] };
      srv.app.db.prepare('UPDATE setup_versions SET content = ? WHERE id = ?').run(JSON.stringify(c), r.id);
    }
    expect(
      srv.app.db.prepare('SELECT content FROM setup_versions WHERE id = ?').get(rows.at(-1)!.id),
    ).toMatchObject({ content: expect.stringContaining('"counts":{"d6":2}') });
    const got = srv.app.setups.versionContent(rows.at(-1)!.id);
    expect(got.zones.find((x) => x.key === 'dice')?.dice).toEqual(now);
  });
});
