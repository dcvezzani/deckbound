import fs from 'node:fs';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import sharp from 'sharp';
import { startServer, api, newPlayer, type TestServer } from './harness.js';

let srv: TestServer;
let dave: { token: string };
beforeAll(async () => {
  srv = await startServer();
  dave = await newPlayer(srv, 'Dave');
});
afterAll(async () => srv.stop());

const D = (m: string, u: string, b?: unknown) => api(srv, m, u, b, dave.token);
const lib = async () => (await D('GET', '/api/library/images')).data as any[];

/** A 600×400 grey photo with a dark, narrow 160×280 card at (220, 60). */
async function photo(plain = false) {
  const base = sharp({ create: { width: 600, height: 400, channels: 3, background: '#b0b0b0' } });
  if (plain) return base.png().toBuffer();
  const card = await sharp({ create: { width: 160, height: 280, channels: 3, background: '#101820' } })
    .png()
    .toBuffer();
  return base
    .composite([{ input: card, left: 220, top: 60 }])
    .png()
    .toBuffer();
}
async function upload(png: Buffer, file: string, autocrop?: boolean) {
  const fd = new FormData();
  if (autocrop !== undefined) fd.append('autocrop', autocrop ? '1' : '0');
  fd.append('file', new Blob([png], { type: 'image/png' }), file);
  return api(srv, 'POST', '/api/images', fd, dave.token);
}
/** Alpha at a few points of a stored card image (750×1050). */
async function alphaAt(id: string, pts: [number, number][]) {
  const { data, info } = await sharp(fs.readFileSync(srv.app.images.file(id)))
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  return pts.map(([x, y]) => data[(y * info.width + x) * info.channels + 3]);
}

describe('card-image-editing: crop box and Auto-crop on import', () => {
  it("a 'contain' edit centres the crop at its own shape with transparent sides", async () => {
    const up = await upload(await photo(), 'narrow.png');
    const crop = { rotate: 0, x: 220, y: 60, w: 160, h: 280, fit: 'contain' as const };
    const ed = await D('POST', `/api/library/images/${up.data.id}/edit`, crop);
    expect(ed.status).toBe(200);
    expect(ed.data.edit).toEqual(crop);
    // 160:280 is narrower than 5:7: full height, about 600 px wide, centred, transparent at the sides
    const [left, centre, right, top] = await alphaAt(ed.data.id, [
      [20, 525],
      [375, 525],
      [730, 525],
      [375, 5],
    ]);
    expect(left).toBe(0);
    expect(right).toBe(0);
    expect(centre).toBe(255);
    expect(top).toBe(255);
  });

  it('a crop reaching past the picture is kept inside it', async () => {
    const up = await upload(await photo(), 'edge.png');
    const ed = await D('POST', `/api/library/images/${up.data.id}/edit`, {
      rotate: 0,
      x: -50,
      y: -50,
      w: 300,
      h: 300,
      fit: 'contain',
    });
    expect(ed.status).toBe(200);
  });

  it('Auto-crop on import adds only the cropped image, named after the file, with its original and crop', async () => {
    const before = (await lib()).length;
    const up = await upload(await photo(), 'IMG_1004.png', true);
    expect(up.status).toBe(200);
    expect(up.data.autocropped).toBe(true);
    const all = await lib();
    expect(all.length).toBe(before + 1);
    const e = all.find((i) => i.id === up.data.id);
    expect(e.name).toBe('IMG_1004');
    expect(e.original?.bytes).toBeGreaterThan(0);
    expect(e.edit.fit).toBe('contain');
    // the crop hugs the card (1% margin)
    expect(Math.abs(e.edit.x - 220)).toBeLessThanOrEqual(8);
    expect(Math.abs(e.edit.y - 60)).toBeLessThanOrEqual(8);
    expect(Math.abs(e.edit.w - 160)).toBeLessThanOrEqual(16);
    expect(Math.abs(e.edit.h - 280)).toBeLessThanOrEqual(16);
    const [side, centre] = await alphaAt(up.data.id, [
      [20, 525],
      [375, 525],
    ]);
    expect(side).toBe(0);
    expect(centre).toBe(255);
  });

  it('with no card found, or the option off, the image joins as uploaded', async () => {
    const plain = await upload(await photo(true), 'plain.png', true);
    expect(plain.data.autocropped).toBe(false);
    expect((await lib()).find((i) => i.id === plain.data.id).edit).toBeNull();
    const off = await upload(await photo(), 'off.png', false);
    expect(off.data.autocropped).toBe(false);
    expect((await lib()).find((i) => i.id === off.data.id).edit).toBeNull();
  });
});

describe('bulk-card-edit: Auto-crop a library image from its original', () => {
  it('crops into a new "(edited)" entry; null with no card; 409 without an original; 404 for others', async () => {
    // a photo no other test crops (identical crops share one library entry)
    const own = await sharp(await photo())
      .modulate({ brightness: 1.06 })
      .png()
      .toBuffer();
    const up = await upload(own, 'IMG_2001.png');
    const r = await D('POST', `/api/library/images/${up.data.id}/autocrop`);
    expect(r.status).toBe(200);
    expect(r.data.image.name).toBe('IMG_2001 (edited)');
    expect(r.data.image.id).not.toBe(up.data.id);
    expect(r.data.image.edit.fit).toBe('contain');
    expect(r.data.image.original?.bytes).toBeGreaterThan(0);
    // re-crop an edited one: same crop, same image
    const again = await D('POST', `/api/library/images/${r.data.image.id}/autocrop`);
    expect(again.data.image.id).toBe(r.data.image.id);

    const plain = await upload(await photo(true), 'plain2.png');
    expect((await D('POST', `/api/library/images/${plain.data.id}/autocrop`)).data).toEqual({ image: null });

    const sam = await newPlayer(srv, 'Sam');
    expect(
      (await api(srv, 'POST', `/api/library/images/${up.data.id}/autocrop`, undefined, sam.token)).status,
    ).toBe(404);

    await D('POST', '/api/library/originals/delete', { images: [up.data.id] });
    expect((await D('POST', `/api/library/images/${up.data.id}/autocrop`)).status).toBe(409);
  });
});
