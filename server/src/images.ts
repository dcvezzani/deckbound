import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { autocrop, dieImages, type DieCrop, type ImageEdit } from '@vct/shared';
import type { App } from './app.js';
import { HttpError, sha256 } from './util.js';

export const CARD_W = 750;
export const CARD_H = 1050;
export const THUMB_W = 250;
export const THUMB_H = 350;
export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;
const ALLOWED = new Set(['png', 'jpeg', 'webp']);
export const UPLOAD_RULES = 'PNG, JPEG or WebP images up to 10 MB';
/** card-image-editing: the longest side an original is kept at. */
export const SOURCE_MAX = 2000;

/** dice-images: the longest side of the square image on a die. */
export const DIE_IMAGE = 512;
const DIE_IMAGE_REF = /"diceImageId":"([a-f0-9]{64})"/g;
/** A square image is made before its design is saved: cleanup leaves it alone at least this long. */
const DIE_GRACE_MS = 24 * 3600_000;

export class Images {
  dir: string;
  constructor(private app: App) {
    this.dir = path.join(app.opts.dataDir, 'images');
    fs.mkdirSync(this.dir, { recursive: true });
  }

  file(id: string, thumb = false) {
    return path.join(this.dir, `${id}${thumb ? '.thumb' : ''}.webp`);
  }

  /** card-image-editing: an original kept for editing. */
  sourceFile(id: string) {
    return path.join(this.dir, `${id}.src.webp`);
  }

  sourceExists(id: string) {
    return fs.existsSync(this.sourceFile(id));
  }

  exists(id: string) {
    return fs.existsSync(this.file(id));
  }

  /** Validates, normalizes to a 750×1050 card frame (no distortion) and stores content-addressed. */
  async ingest(
    input: Buffer,
    ownerId: string | null,
    keepSource = true,
  ): Promise<{ id: string; width: number; height: number; sourceId: string | null }> {
    if (input.byteLength > MAX_UPLOAD_BYTES) throw new HttpError(413, 'TOO_LARGE', `Upload rejected: use ${UPLOAD_RULES}`);
    let meta: sharp.Metadata;
    try {
      meta = await sharp(input).metadata();
    } catch {
      throw new HttpError(400, 'BAD_IMAGE', `Not a readable image: use ${UPLOAD_RULES}`);
    }
    if (!meta.format || !ALLOWED.has(meta.format)) throw new HttpError(415, 'BAD_FORMAT', `Unsupported format: use ${UPLOAD_RULES}`);
    let out: Buffer;
    let src: { data: Buffer; info: sharp.OutputInfo } | null;
    try {
      const base = sharp(input, { failOn: 'error' }).rotate();
      out = await base
        .clone()
        .resize(CARD_W, CARD_H, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
        .webp({ quality: 86 })
        .toBuffer();
      // card-image-editing: the original, kept for editing until its owner deletes it
      src = keepSource
        ? await base
        .clone()
        .resize(SOURCE_MAX, SOURCE_MAX, { fit: 'inside', withoutEnlargement: true })
        .webp({ quality: 90 })
        .toBuffer({ resolveWithObject: true })
        : null;
    } catch {
      throw new HttpError(400, 'BAD_IMAGE', `Could not decode image: use ${UPLOAD_RULES}`);
    }
    const sourceId = src ? sha256(src.data) : null;
    if (src && sourceId) {
      if (!this.sourceExists(sourceId)) fs.writeFileSync(this.sourceFile(sourceId), src.data);
      this.app.db
        .prepare('INSERT OR IGNORE INTO image_sources (id, width, height, bytes, created_at) VALUES (?, ?, ?, ?, ?)')
        .run(sourceId, src.info.width, src.info.height, src.data.byteLength, Date.now());
    }
    return { ...(await this.store(out, ownerId)), sourceId };
  }

  /** Stores a 750×1050 card image (and its thumbnail) content-addressed. */
  private async store(out: Buffer, ownerId: string | null): Promise<{ id: string; width: number; height: number }> {
    const thumb = await sharp(out).resize(THUMB_W, THUMB_H).webp({ quality: 80 }).toBuffer();
    const id = sha256(out);
    if (!this.exists(id)) {
      fs.writeFileSync(this.file(id), out);
      fs.writeFileSync(this.file(id, true), thumb);
    }
    this.app.db
      .prepare('INSERT OR IGNORE INTO images (id, owner_id, width, height, bytes, created_at) VALUES (?, ?, ?, ?, ?, ?)')
      .run(id, ownerId, CARD_W, CARD_H, out.byteLength, Date.now());
    return { id, width: CARD_W, height: CARD_H };
  }

  /**
   * card-image-editing: renders a card image from an original: a quarter-turn rotation, then the crop. With fit
   * 'contain' (the crop box) the crop, kept inside the picture, is centred at its own shape in 750×1050 with
   * transparent space around it; with 'fill' (older edits) the card-shaped frame is stretched to 750×1050 and
   * areas outside the picture stay transparent.
   */
  async renderEdit(sourceId: string, e: ImageEdit, ownerId: string) {
    if (!this.sourceExists(sourceId)) throw new HttpError(404, 'NO_ORIGINAL', 'The original was deleted. Upload the image again to edit it');
    const rotated = await sharp(this.sourceFile(sourceId)).rotate(e.rotate).ensureAlpha().toBuffer({ resolveWithObject: true });
    const W = rotated.info.width;
    const H = rotated.info.height;
    if (e.fit === 'contain') {
      const x = Math.min(Math.max(0, e.x), W - 1);
      const y = Math.min(Math.max(0, e.y), H - 1);
      const w = Math.max(1, Math.min(e.x + e.w, W) - x);
      const h = Math.max(1, Math.min(e.y + e.h, H) - y);
      const out = await sharp(rotated.data)
        .extract({ left: x, top: y, width: w, height: h })
        .resize(CARD_W, CARD_H, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
        .webp({ quality: 86 })
        .toBuffer();
      return this.store(out, ownerId);
    }
    const ix = Math.max(0, e.x);
    const iy = Math.max(0, e.y);
    const iw = Math.min(e.x + e.w, W) - ix;
    const ih = Math.min(e.y + e.h, H) - iy;
    if (iw < 1 || ih < 1) throw new HttpError(400, 'EMPTY_CROP', 'The frame does not cover the picture');
    const clear = { r: 0, g: 0, b: 0, alpha: 0 };
    const cropped = await sharp(rotated.data)
      .extract({ left: ix, top: iy, width: iw, height: ih })
      .extend({ left: ix - e.x, top: iy - e.y, right: e.x + e.w - (ix + iw), bottom: e.y + e.h - (iy + ih), background: clear })
      .toBuffer();
    const out = await sharp(cropped).resize(CARD_W, CARD_H, { fit: 'fill' }).webp({ quality: 86 }).toBuffer();
    return this.store(out, ownerId);
  }

  /** dice-images: the picture a side is cut from: the original if it is kept, else the card image without its clear border. */
  async dieSource(imageId: string, sourceId: string | null): Promise<Buffer> {
    if (sourceId && this.sourceExists(sourceId)) return fs.promises.readFile(this.sourceFile(sourceId));
    const card = sharp(this.file(imageId));
    if (!(await card.metadata()).hasAlpha) return card.toBuffer();
    try {
      return await card.clone().trim({ background: { r: 0, g: 0, b: 0, alpha: 0 }, threshold: 1 }).webp({ quality: 90 }).toBuffer();
    } catch {
      return card.toBuffer(); // nothing to trim
    }
  }

  /** dice-images: cuts a square out of a picture for a die side. Each player's squares are their own. */
  async renderDie(source: Buffer, c: DieCrop, ownerId: string): Promise<string> {
    const { data, info } = await sharp(source).rotate(c.rotate).ensureAlpha().toBuffer({ resolveWithObject: true });
    const size = Math.min(c.size, info.width, info.height);
    const out = await sharp(data)
      .extract({ left: Math.min(c.x, info.width - size), top: Math.min(c.y, info.height - size), width: size, height: size })
      .resize(DIE_IMAGE, DIE_IMAGE, { fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 86 })
      .toBuffer({ resolveWithObject: true });
    const id = sha256(Buffer.concat([Buffer.from(`die:${ownerId}:`), out.data]));
    fs.writeFileSync(this.file(id), out.data);
    this.app.db
      .prepare(
        `INSERT INTO images (id, owner_id, width, height, bytes, created_at) VALUES (?, ?, ?, ?, ?, ?)
         ON CONFLICT(id) DO UPDATE SET created_at = excluded.created_at`,
      )
      .run(id, ownerId, out.info.width, out.info.height, out.data.byteLength, Date.now());
    return id;
  }

  /** dice-images: refuses dice that name an image which is gone or which the player may not see. */
  checkDice(value: unknown, playerId: string): void {
    for (const [, id] of (JSON.stringify(value) ?? '').matchAll(DIE_IMAGE_REF))
      if (!this.exists(id) || !this.canFetch(id, playerId)) throw new HttpError(403, 'NO_IMAGE', "A picture on these dice isn't available to you");
  }

  /**
   * card-image-editing (Auto-crop on import): finds the card in an original, as the editor's Auto-crop does (on a
   * copy at most 400 px across), and returns the crop in the original's pixels, or null when no card stands out.
   */
  async autocropSource(sourceId: string): Promise<ImageEdit | null> {
    if (!this.sourceExists(sourceId)) return null;
    const meta = await sharp(this.sourceFile(sourceId)).metadata();
    const W = meta.width ?? 0;
    const H = meta.height ?? 0;
    if (!W || !H) return null;
    const { data, info } = await sharp(this.sourceFile(sourceId))
      .resize(400, 400, { fit: 'inside', withoutEnlargement: true })
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });
    const b = autocrop({ width: info.width, height: info.height, data });
    if (!b) return null;
    const sx = W / info.width;
    const sy = H / info.height;
    const x = Math.round(b.x * sx);
    const y = Math.round(b.y * sy);
    return {
      rotate: 0,
      x,
      y,
      w: Math.max(8, Math.min(W, Math.round((b.x + b.w) * sx)) - x),
      h: Math.max(8, Math.min(H, Math.round((b.y + b.h) * sy)) - y),
      fit: 'contain',
    };
  }

  /** card-image-editing: removes originals no library entry refers to any more. */
  gcSources(onlyIds?: string[], graceMs = 3600_000): number {
    const rows = (
      onlyIds
        ? onlyIds.map((id) => ({ id, created_at: 0 }))
        : this.app.db.prepare('SELECT id, created_at FROM image_sources').all()
    ) as { id: string; created_at: number }[];
    let removed = 0;
    for (const r of rows) {
      if (!onlyIds && Date.now() - r.created_at < graceMs) continue;
      if (this.app.db.prepare('SELECT 1 FROM library_images WHERE source_id = ?').get(r.id)) continue;
      fs.rmSync(this.sourceFile(r.id), { force: true });
      this.app.db.prepare('DELETE FROM image_sources WHERE id = ?').run(r.id);
      removed++;
    }
    return removed;
  }

  /** Every image id referenced by any deck version, draft or table snapshot. */
  referenced(): Set<string> {
    const ids = new Set<string>();
    const scan = (json: string) => {
      for (const m of json.matchAll(/"(?:frontImageId|backImageId)":"([a-f0-9]{64})"/g)) ids.add(m[1]);
    };
    for (const r of this.app.db.prepare('SELECT content FROM deck_versions').iterate() as Iterable<any>) scan(r.content);
    for (const r of this.app.db.prepare('SELECT content FROM deck_drafts').iterate() as Iterable<any>) scan(r.content);
    for (const r of this.app.db.prepare('SELECT content FROM table_decks').iterate() as Iterable<any>) scan(r.content);
    // dice-images: dice in designs, saved zones, setups and tables. A table's stored actions count too, and so do the
    // moments a running table can go back to, which may have dice that were removed since
    for (const sql of [
      'SELECT def_json AS j FROM saved_dice',
      'SELECT def_json AS j FROM saved_zones',
      'SELECT content AS j FROM setup_versions',
      'SELECT content AS j FROM setup_drafts',
      'SELECT state AS j FROM game_tables',
      'SELECT undo AS j FROM game_tables WHERE undo IS NOT NULL',
      'SELECT action AS j FROM table_actions',
    ])
      for (const r of this.app.db.prepare(`SELECT j FROM (${sql}) WHERE j LIKE '%"diceImageId"%'`).iterate() as Iterable<{ j: string }>)
        for (const m of r.j.matchAll(DIE_IMAGE_REF)) ids.add(m[1]);
    for (const t of this.app.tables.sessions.values())
      for (const s of [t.state, ...t.engine.history.map((h) => h.state)])
        for (const z of Object.values(s.zones)) if (z.dice) for (const id of dieImages(z.dice)) ids.add(id);
    // Images kept in any player's library stay until they are removed from it (image-library).
    for (const r of this.app.db.prepare('SELECT DISTINCT image_id FROM library_images').iterate() as Iterable<any>) ids.add(r.image_id);
    return ids;
  }

  /** Removes image files nothing references any more (uploads younger than `graceMs` are kept). */
  gc(graceMs = 3600_000, onlyId?: string): number {
    const keep = this.referenced();
    const rows = (
      onlyId
        ? this.app.db.prepare('SELECT id, width, created_at FROM images WHERE id = ?').all(onlyId)
        : this.app.db.prepare('SELECT id, width, created_at FROM images').all()
    ) as { id: string; width: number; created_at: number }[];
    let removed = 0;
    for (const r of rows) {
      const grace = r.width === CARD_W ? graceMs : Math.max(graceMs, DIE_GRACE_MS);
      if (keep.has(r.id) || Date.now() - r.created_at < grace) continue;
      fs.rmSync(this.file(r.id), { force: true });
      fs.rmSync(this.file(r.id, true), { force: true });
      this.app.db.prepare('DELETE FROM images WHERE id = ?').run(r.id);
      removed++;
    }
    return removed;
  }

  /** Can this player fetch the image? Uploader, library holder, or it belongs to a deck, setup or dice they can view or a table they are at. */
  canFetch(id: string, playerId: string | null, shareToken?: string): boolean {
    const row = this.app.db.prepare('SELECT owner_id FROM images WHERE id = ?').get(id) as any;
    if (row && playerId && row.owner_id === playerId) return true;
    if (playerId && this.app.library.holds(playerId, id)) return true;
    const needle = `%${id}%`;
    if (playerId) {
      const tid = this.app.playerTables.get(playerId);
      if (tid && this.app.db.prepare('SELECT 1 FROM table_decks WHERE table_id = ? AND content LIKE ?').get(tid, needle)) return true;
    }
    const decks = this.app.db
      .prepare(
        `SELECT DISTINCT d.id FROM decks d
         LEFT JOIN deck_versions v ON v.id = d.current_version_id
         LEFT JOIN deck_drafts dr ON dr.deck_id = d.id
         WHERE v.content LIKE ? OR (dr.content LIKE ? AND d.owner_id = ?)`,
      )
      .all(needle, needle, playerId ?? '') as { id: string }[];
    if (decks.some((d) => this.app.decks.canView(d.id, playerId, shareToken) !== null)) return true;
    return this.onVisibleDice(id, playerId, shareToken);
  }
  /** dice-images: is the image on dice the player can see: at their table, in their designs or saved zones, or in a setup? */
  private onVisibleDice(id: string, playerId: string | null, shareToken?: string): boolean {
    const needle = `%"diceImageId":"${id}"%`;
    if (playerId) {
      const t = this.app.tables.get(this.app.playerTables.get(playerId) ?? '');
      if (t && Object.values(t.state.zones).some((z) => z.dice && dieImages(z.dice).includes(id))) return true;
      for (const table of ['saved_dice', 'saved_zones'])
        if (this.app.db.prepare(`SELECT 1 FROM ${table} WHERE owner_id = ? AND def_json LIKE ?`).get(playerId, needle)) return true;
    }
    const setups = this.app.db
      .prepare(
        `SELECT DISTINCT s.id FROM setups s
         LEFT JOIN setup_versions v ON v.id = s.current_version_id
         LEFT JOIN setup_drafts dr ON dr.setup_id = s.id
         WHERE v.content LIKE ? OR (dr.content LIKE ? AND s.owner_id = ?)`,
      )
      .all(needle, needle, playerId ?? '') as { id: string }[];
    return setups.some((s) => this.app.setups.canView(s.id, playerId, shareToken) !== null);
  }
}
