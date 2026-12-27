import fs from 'node:fs';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import sharp from 'sharp';
import { startServer, api, newPlayer, type TestServer } from './harness.js';

let srv: TestServer;
let dave: { token: string };
let sam: { token: string };
beforeAll(async () => {
  srv = await startServer();
  dave = await newPlayer(srv, 'Dave');
  sam = await newPlayer(srv, 'Sam');
});
afterAll(async () => srv.stop());

const D = (m: string, u: string, b?: unknown) => api(srv, m, u, b, dave.token);
const S = (m: string, u: string, b?: unknown) => api(srv, m, u, b, sam.token);
const lib = async (call = D) => (await call('GET', '/api/library/images')).data as any[];

/** A 600×400 grey "tablecloth" photo with a dark 200×280 "card" at (200, 60). */
async function photo() {
  const card = await sharp({ create: { width: 200, height: 280, channels: 3, background: '#101820' } })
    .png()
    .toBuffer();
  return sharp({ create: { width: 600, height: 400, channels: 3, background: '#b0b0b0' } })
    .composite([{ input: card, left: 200, top: 60 }])
    .png()
    .toBuffer();
}
async function upload(token: string, png: Buffer, file: string) {
  const fd = new FormData();
  fd.append('file', new Blob([png], { type: 'image/png' }), file);
  return api(srv, 'POST', '/api/images', fd, token);
}

describe('card-image-editing', () => {
  it('keeps the original, edits from it into a new library image, re-edits from the same original, and deletes originals', async () => {
    const up = await upload(dave.token, await photo(), 'IMG_0963.png');
    expect(up.status).toBe(200);
    const id = up.data.id as string;
    let entry = (await lib()).find((i) => i.id === id);
    expect(entry.original?.bytes).toBeGreaterThan(0);
    expect(entry.edit).toBeNull();

    // the original, full size, only for its owner
    const orig = await D('GET', `/api/library/images/${id}/original`);
    expect(orig.status).toBe(200);
    expect((await sharp(orig.data).metadata()).width).toBe(600);
    expect((await S('GET', `/api/library/images/${id}/original`)).status).toBe(404);

    // crop to the card: a new image, the card fills it (its centre and corners are dark)
    const crop = { rotate: 0, x: 200, y: 60, w: 200, h: 280 };
    const ed = await D('POST', `/api/library/images/${id}/edit`, crop);
    expect(ed.status).toBe(200);
    expect(ed.data.name).toBe('IMG_0963 (edited)');
    expect(ed.data.id).not.toBe(id);
    expect(ed.data.edit).toEqual(crop);
    const px = await sharp(fs.readFileSync(srv.app.images.file(ed.data.id)))
      .raw()
      .toBuffer({ resolveWithObject: true });
    expect(px.info.width).toBe(750);
    const at = (x: number, y: number) => px.data[(y * px.info.width + x) * px.info.channels];
    expect(at(375, 525)).toBeLessThan(60);
    expect(at(10, 10)).toBeLessThan(60);
    expect((await lib()).some((i) => i.id === id)).toBe(true); // the image it came from stays

    // re-editing the edited image starts from the same original
    expect((await D('GET', `/api/library/images/${ed.data.id}/original`)).status).toBe(200);
    const again = await D('POST', `/api/library/images/${ed.data.id}/edit`, {
      ...crop,
      rotate: 90,
      x: 0,
      y: 0,
      w: 400,
      h: 560,
    });
    expect(again.status).toBe(200);
    expect(again.data.name).toBe('IMG_0963 (edited)');

    // a crop off the picture is refused; Sam cannot edit Dave's image
    expect(
      (await D('POST', `/api/library/images/${id}/edit`, { rotate: 0, x: 5000, y: 0, w: 50, h: 70 })).status,
    ).toBe(400);
    expect((await S('POST', `/api/library/images/${id}/edit`, crop)).status).toBe(404);

    // delete the originals of the edited image: every entry sharing it loses its original; the file goes
    const srcId = entry.original.id;
    const del = await D('POST', '/api/library/originals/delete', { images: [ed.data.id] });
    expect(del.data.deleted).toBe(1);
    entry = (await lib()).find((i) => i.id === id);
    expect(entry.original).toBeNull();
    expect((await lib()).every((i) => !i.original)).toBe(true);
    expect(fs.existsSync(srv.app.images.sourceFile(srcId))).toBe(false);
    expect((await D('POST', `/api/library/images/${ed.data.id}/edit`, crop)).status).toBe(409);
    expect(srv.app.images.exists(ed.data.id)).toBe(true); // images are unchanged
  });

  it("another player's copy of a card gets no original and keeps its image when the uploader edits and deletes", async () => {
    const png = await sharp({ create: { width: 300, height: 300, channels: 3, background: '#335577' } })
      .png()
      .toBuffer();
    const id = (await upload(dave.token, png, 'ship.png')).data.id as string;
    const deck = (await S('POST', '/api/decks', { name: 'Copied' })).data;
    const content = {
      name: 'Copied',
      propertyTemplate: [],
      cards: [{ id: 'c', name: 'Ship', count: 1, metadata: {}, frontImageId: id }],
    };
    expect((await S('PUT', `/api/decks/${deck.id}/draft`, { content })).status).toBe(200);
    expect((await lib(S)).some((i) => i.id === id)).toBe(false);
    expect((await S('GET', `/api/library/images/${id}/original`)).status).toBe(404);
    await D('POST', `/api/library/images/${id}/edit`, { rotate: 0, x: 0, y: 0, w: 200, h: 280 });
    await D('POST', '/api/library/originals/delete', { images: [id] });
    const draft = (await S('GET', `/api/decks/${deck.id}`)).data;
    expect(JSON.stringify(draft)).toContain(id);
  });

  it('removing a library image removes its original once nothing refers to it', async () => {
    const png = await sharp({ create: { width: 320, height: 200, channels: 3, background: '#775533' } })
      .png()
      .toBuffer();
    const id = (await upload(dave.token, png, 'gone.png')).data.id as string;
    const src = (await lib()).find((i) => i.id === id).original.id;
    expect(fs.existsSync(srv.app.images.sourceFile(src))).toBe(true);
    expect((await D('DELETE', `/api/library/images/${id}`)).status).toBe(200);
    expect(fs.existsSync(srv.app.images.sourceFile(src))).toBe(false);
  });
});
