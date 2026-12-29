import sharp from 'sharp';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { DieCrop } from '@vct/shared';
import { Client, api, startServer, until, type TestServer } from './harness.js';
import { miniContent, tableWith } from './fixtures.js';

let srv: TestServer;
beforeAll(async () => {
  srv = await startServer({ rate: { perSecond: 1000, burst: 1000 } });
});
afterAll(async () => srv.stop());

const call = (c: Client) => (m: string, u: string, b?: unknown) => api(srv, m, u, b, c.token);
const crop: DieCrop = { rotate: 0, x: 0, y: 0, size: 300 };

/** Uploads a wide picture, red on the left and blue on the right. */
async function upload(c: Client, name: string, w = 1200, h = 600, alpha = 1) {
  const half = await sharp({
    create: { width: w / 2, height: h, channels: 4, background: { r: 0, g: 0, b: 255, alpha } },
  })
    .png()
    .toBuffer();
  const png = await sharp({
    create: { width: w, height: h, channels: 4, background: { r: 255, g: 0, b: 0, alpha } },
  })
    .composite([{ input: half, left: w / 2, top: 0 }])
    .png()
    .toBuffer();
  const fd = new FormData();
  fd.append('name', name);
  fd.append('file', new Blob([png], { type: 'image/png' }), 'x.png');
  return (await call(c)('POST', '/api/images', fd)).data.id as string;
}
const cut = async (c: Client, from: string, k: DieCrop = crop) =>
  (await call(c)('POST', `/api/library/images/${from}/die`, k)).data.id as string;
const design = (diceImageId: string, fromImageId?: string) => ({
  sides: 2,
  color: '#112233',
  glyph: '#ffffff',
  faces: {
    1: {
      kind: 'image',
      diceImageId,
      ...(fromImageId ? { fromImageId, crop } : {}),
      name: 'Dark Mark',
      value: 3,
    },
  },
});
const zoneDice = (id: string, from?: string) => {
  const d = design(id, from);
  return { dice: [{ key: 'x1', sides: 2, count: 1, design: { name: 'House', faces: d.faces } }] };
};
const see = async (c: Client, id: string, share = '') =>
  (await call(c)('GET', `/api/images/${id}.webp${share}`)).status;
const pixel = async (c: Client, id: string) => {
  const r = await call(c)('GET', `/api/images/${id}.webp`);
  const { data, info } = await sharp(r.data).raw().toBuffer({ resolveWithObject: true });
  return { w: info.width, h: info.height, r: data[0], b: data[2] };
};

describe('dice-images: the square (1.2)', () => {
  it('is cut from the turned original, or from the picture on the card when the original is gone', async () => {
    const a = await Client.connect(srv, 'Cutter');
    const from = await upload(a, 'Flag');
    expect(await pixel(a, await cut(a, from))).toMatchObject({ w: 300, h: 300 });
    expect((await pixel(a, await cut(a, from))).r).toBeGreaterThan(200);
    const big = await pixel(a, await cut(a, from, { rotate: 0, x: 600, y: 0, size: 600 }));
    expect(big).toMatchObject({ w: 512, h: 512 });
    expect(big.b).toBeGreaterThan(200);
    // half a turn puts blue on the left
    expect((await pixel(a, await cut(a, from, { ...crop, rotate: 180 }))).b).toBeGreaterThan(200);

    await call(a)('POST', '/api/library/originals/delete', { images: [from] });
    const src = await call(a)('GET', `/api/library/images/${from}/die-source`);
    const meta = await sharp(src.data).metadata();
    expect([meta.width, Math.abs(meta.height! - 375) <= 2]).toEqual([750, true]); // without the card's clear border
    // a crop outside the smaller picture is moved into it
    expect(
      (await pixel(a, await cut(a, from, { rotate: 0, x: 9000, y: 9000, size: 200 }))).b,
    ).toBeGreaterThan(200);

    const b = await Client.connect(srv, 'Stranger');
    expect((await call(b)('POST', `/api/library/images/${from}/die`, crop)).status).toBe(404);
    expect((await call(b)('GET', `/api/library/images/${from}/die-source`)).status).toBe(404);
    expect((await call(a)('POST', `/api/library/images/${from}/die`, { ...crop, rotate: 45 })).status).toBe(
      400,
    );
    // a fully clear picture has nothing to trim
    const clear = await upload(a, 'Clear', 400, 400, 0);
    await call(a)('POST', '/api/library/originals/delete', { images: [clear] });
    expect((await call(a)('POST', `/api/library/images/${clear}/die`, crop)).status).toBe(200);
    // it is not a library image
    expect((await call(a)('GET', '/api/library/images')).data).toHaveLength(2);
  });
});

describe('dice-images: who sees them, and how long they are kept (1.3, 1.4, 1.5)', () => {
  it('a table: its players see them, nobody else; deleting the design and going back keep them', async () => {
    const [a, b, c] = await Promise.all(['Dave', 'Sam', 'Mallory'].map((n) => Client.connect(srv, n)));
    const from = await upload(a, 'Dark Mark');
    const id = await cut(a, from);
    expect([await see(a, id), await see(b, id), await see(c, id)]).toEqual([200, 404, 404]);

    // the design protects the library image
    const saved = (await call(a)('POST', '/api/dice', { name: 'House', def: design(id, from) })).data;
    expect(saved.def.faces[1]).toMatchObject({ fromImageId: from, crop });
    expect((await call(a)('GET', '/api/library/images')).data[0].uses.dice).toBe(1);
    const no = await call(a)('DELETE', `/api/library/images/${from}`);
    expect([no.status, no.data.error]).toEqual([409, 'Used by 1 die']);

    // ids can't be used to gain access
    expect((await call(c)('POST', '/api/dice', { name: 'Stolen', def: design(id) })).status).toBe(403);
    await tableWith(srv, c, []);
    expect((await c.act({ type: 'zoneAdd', name: 'Dice', layout: 'dice', dice: zoneDice(id) })).ok).toBe(
      false,
    );

    await tableWith(srv, a, [b]);
    expect(
      (await a.act({ type: 'zoneAdd', name: 'Dice', layout: 'dice', dice: zoneDice(id, from) })).ok,
    ).toBe(true);
    const zone = () => b.table!.zones.find((z) => z.layout === 'dice');
    await until(() => !!zone());
    expect(zone()!.dice!.dice[0].design!.faces[1]).toEqual({
      kind: 'image',
      diceImageId: id,
      name: 'Dark Mark',
      value: 3,
    });
    expect([await see(b, id), await see(c, id)]).toEqual([200, 404]);

    // only the table holds it now
    expect((await call(a)('DELETE', `/api/dice/${saved.id}`)).status).toBe(200);
    expect((await call(a)('DELETE', `/api/library/images/${from}`)).status).toBe(200);
    const old = () => srv.app.db.prepare('UPDATE images SET created_at = 0').run();
    old();
    srv.app.images.gc(0);
    expect(await see(b, id)).toBe(200);
    const mark = a.table!.log.at(-1)!.id;
    await a.act({ type: 'zoneRemove', zone: zone()!.id });
    await until(() => !zone());
    srv.app.tables.sessions.get(a.table!.id)!.snapshot(); // (drops the stored actions)
    srv.app.images.gc(0);
    expect(srv.app.images.exists(id)).toBe(true);
    expect((await a.act({ type: 'rewind', to: mark })).ok).toBe(true);
    await until(() => !!zone());
    expect(await see(b, id)).toBe(200);
  });

  it('a new square survives cleanup for a while; an old unused one goes', async () => {
    const a = await Client.connect(srv, 'Editor');
    const id = await cut(a, await upload(a, 'Fresh', 800, 400));
    srv.app.images.gc(0);
    expect(srv.app.images.exists(id)).toBe(true);
    srv.app.db.prepare('UPDATE images SET created_at = 0 WHERE id = ?').run(id);
    srv.app.images.gc(0);
    expect(srv.app.images.exists(id)).toBe(false);
  });

  it('a setup: whoever may view it sees them, and a copy keeps them', async () => {
    const [a, b] = await Promise.all(['Maker', 'Reader'].map((n) => Client.connect(srv, n)));
    const id = await cut(a, await upload(a, 'Seal', 640, 640));
    const s = (await call(a)('POST', '/api/setups', { name: 'Seals' })).data;
    const base = miniContent('Seals');
    const content = {
      ...base,
      zones: [...base.zones, { key: 'd', name: 'Dice', layout: 'dice', down: 0, up: 0, dice: zoneDice(id) }],
    };
    const r = await call(a)('POST', `/api/setups/${s.id}/save`, { content });
    expect([r.status, r.data.error]).toEqual([200, undefined]);
    expect(await see(b, id)).toBe(404);
    const v = (await call(a)('PUT', `/api/setups/${s.id}/visibility`, { visibility: 'link' })).data;
    expect(await see(b, id)).toBe(404);
    expect(await see(b, id, `?share=${v.shareToken}`)).toBe(200);
    expect((await call(b)('POST', `/api/setups/${s.id}/clone?share=${v.shareToken}`)).status).toBe(200);
    expect(await see(b, id)).toBe(200);
  });
});
