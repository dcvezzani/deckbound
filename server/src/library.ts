import fs from 'node:fs';
import type { FastifyInstance } from 'fastify';
import { DeleteOriginals, DieCropSchema, ImageEditSchema, RenameLibraryImage, type ImageEdit, type LibraryImage } from '@vct/shared';
import type { App } from './app.js';
import { HttpError } from './util.js';
import { addContentToLibrary } from './db.js';

type Uses = LibraryImage['uses'];

/** A player's private image library: membership + names over the content-addressed image store. */
export class Library {
  constructor(private app: App) {}

  /**
   * Adds an image to a player's library. Re-adding keeps the existing entry and name; an entry without an original
   * gains the one given (card-image-editing).
   */
  add(playerId: string, imageId: string, name: string, sourceId: string | null = null, edit: ImageEdit | null = null) {
    this.app.db
      .prepare(
        `INSERT INTO library_images (player_id, image_id, name, added_at, source_id, edit_json) VALUES (?, ?, ?, ?, ?, ?)
         ON CONFLICT DO UPDATE SET
           edit_json = CASE WHEN library_images.source_id IS NULL OR excluded.edit_json IS NOT NULL THEN excluded.edit_json ELSE library_images.edit_json END,
           source_id = COALESCE(excluded.source_id, library_images.source_id)`,
      )
      .run(playerId, imageId, name, Date.now(), sourceId, edit ? JSON.stringify(edit) : null);
  }

  /** card-image-editing: the player's entry for an image, with its original if one is kept. */
  entry(playerId: string, imageId: string) {
    return this.app.db
      .prepare(
        `SELECT l.name, l.source_id AS sourceId, l.edit_json AS editJson, s.bytes FROM library_images l
         LEFT JOIN image_sources s ON s.id = l.source_id WHERE l.player_id = ? AND l.image_id = ?`,
      )
      .get(playerId, imageId) as { name: string; sourceId: string | null; editJson: string | null; bytes: number | null } | undefined;
  }

  /** card-image-editing: a new library image framed from this one's original, named "<name> (edited)". */
  async editImage(playerId: string, imageId: string, e: ImageEdit): Promise<LibraryImage> {
    const ent = this.entry(playerId, imageId);
    if (!ent) throw new HttpError(404, 'NOT_FOUND', 'Image not found in your library');
    if (!ent.sourceId || ent.bytes === null) throw new HttpError(409, 'NO_ORIGINAL', 'The original was deleted. Upload the image again to edit it');
    const img = await this.app.images.renderEdit(ent.sourceId, e, playerId);
    const base = ent.name.replace(/ \(edited\)$/, '');
    const name = `${base.slice(0, 100 - ' (edited)'.length)} (edited)`;
    this.add(playerId, img.id, name, ent.sourceId, e);
    return this.list(playerId).find((i) => i.id === img.id)!;
  }

  /**
   * bulk-card-edit (Auto-crop fronts): crops a library image from its original as Auto-crop on import does, into a
   * new "<name> (edited)" entry. Null when no card stands out.
   */
  async autocropImage(playerId: string, imageId: string): Promise<LibraryImage | null> {
    const ent = this.entry(playerId, imageId);
    if (!ent) throw new HttpError(404, 'NOT_FOUND', 'Image not found in your library');
    if (!ent.sourceId || ent.bytes === null) throw new HttpError(409, 'NO_ORIGINAL', 'The original was deleted. Upload the image again to edit it');
    const e = await this.app.images.autocropSource(ent.sourceId);
    return e ? this.editImage(playerId, imageId, e) : null;
  }

  /**
   * reset-card-fronts: the uncropped version of a library image: another of the player's entries with the same
   * original and no edit, or else the whole original (unrotated) as a new entry named without " (edited)".
   */
  async uncroppedImage(playerId: string, imageId: string): Promise<LibraryImage> {
    const ent = this.entry(playerId, imageId);
    if (!ent) throw new HttpError(404, 'NOT_FOUND', 'Image not found in your library');
    if (!ent.sourceId || ent.bytes === null) throw new HttpError(409, 'NO_ORIGINAL', 'The original was deleted. Upload the image again to edit it');
    const find = (id: string) => this.list(playerId).find((i) => i.id === id)!;
    if (!ent.editJson) return find(imageId);
    const plain = this.app.db
      .prepare('SELECT image_id AS id FROM library_images WHERE player_id = ? AND source_id = ? AND edit_json IS NULL ORDER BY added_at LIMIT 1')
      .get(playerId, ent.sourceId) as { id: string } | undefined;
    if (plain) return find(plain.id);
    const src = this.app.db.prepare('SELECT width, height FROM image_sources WHERE id = ?').get(ent.sourceId) as { width: number; height: number };
    const img = await this.app.images.renderEdit(ent.sourceId, { rotate: 0, x: 0, y: 0, w: src.width, h: src.height, fit: 'contain' }, playerId);
    this.add(playerId, img.id, ent.name.replace(/ \(edited\)$/, '') || ent.name, ent.sourceId);
    return find(img.id);
  }

  /**
   * card-image-editing: forgets the originals of these images (and of every entry sharing them) for this player.
   * Images, decks and tables are unchanged. Returns how many originals were let go.
   */
  deleteOriginals(playerId: string, imageIds: string[]): number {
    const sources = new Set<string>();
    for (const id of imageIds) {
      const s = this.entry(playerId, id)?.sourceId;
      if (s) sources.add(s);
    }
    const clear = this.app.db.prepare('UPDATE library_images SET source_id = NULL, edit_json = NULL WHERE player_id = ? AND source_id = ?');
    for (const s of sources) clear.run(playerId, s);
    this.app.images.gcSources([...sources]);
    return sources.size;
  }

  /** Adds every image a deck's content uses (deck import, clone of own work), named after its cards. */
  addContent(playerId: string, content: Parameters<typeof addContentToLibrary>[2]) {
    addContentToLibrary(this.app.db, playerId, content);
  }

  holds(playerId: string, imageId: string) {
    return !!this.app.db.prepare('SELECT 1 FROM library_images WHERE player_id = ? AND image_id = ?').get(playerId, imageId);
  }

  /** How the player's own decks use each image: the unsaved draft when there is one, else the current version. */
  usage(playerId: string, exceptDeckId = ''): Map<string, Uses> {
    const rows = this.app.db
      .prepare(
        `SELECT d.id, COALESCE(dr.content, v.content) AS content FROM decks d
         JOIN deck_versions v ON v.id = d.current_version_id
         LEFT JOIN deck_drafts dr ON dr.deck_id = d.id
         WHERE d.owner_id = ? AND d.id != ?`,
      )
      .all(playerId, exceptDeckId) as { id: string; content: string }[];
    const map = new Map<string, Uses>();
    const get = (id: string) => {
      let u = map.get(id);
      if (!u) map.set(id, (u = { cards: 0, deckBacks: 0, decks: 0 }));
      return u;
    };
    for (const r of rows) {
      const c = JSON.parse(r.content) as { backImageId?: string; cards?: { frontImageId?: string; backImageId?: string }[] };
      const inDeck = new Set<string>();
      for (const card of c.cards ?? []) {
        const ids = new Set([card.frontImageId, card.backImageId].filter(Boolean) as string[]);
        for (const id of ids) {
          get(id).cards++;
          inDeck.add(id);
        }
      }
      if (c.backImageId) {
        get(c.backImageId).deckBacks++;
        inDeck.add(c.backImageId);
      }
      for (const id of inDeck) get(id).decks++;
    }
    // dice-images: the player's own die designs
    for (const d of this.app.dice.list(playerId)) {
      const from = new Set(Object.values(d.def.faces).flatMap((f) => (f.kind === 'image' && f.fromImageId ? [f.fromImageId] : [])));
      for (const id of from) {
        const u = get(id);
        u.dice = (u.dice ?? 0) + 1;
      }
    }
    return map;
  }

  /** `exceptDeckId` leaves out one deck, so an editor can add its own live counts. */
  list(playerId: string, exceptDeckId?: string): LibraryImage[] {
    const usage = this.usage(playerId, exceptDeckId);
    const rows = this.app.db
      .prepare(
        `SELECT l.image_id AS id, l.name, l.added_at AS addedAt, l.source_id AS sourceId, l.edit_json AS editJson, s.bytes
         FROM library_images l LEFT JOIN image_sources s ON s.id = l.source_id
         WHERE l.player_id = ? ORDER BY l.added_at DESC, l.name`,
      )
      .all(playerId) as { id: string; name: string; addedAt: number; sourceId: string | null; editJson: string | null; bytes: number | null }[];
    return rows
      .filter((r) => this.app.images.exists(r.id))
      .map(({ sourceId, editJson, bytes, ...r }) => ({
        ...r,
        uses: usage.get(r.id) ?? { cards: 0, deckBacks: 0, decks: 0 },
        original: sourceId && bytes !== null ? { id: sourceId, bytes } : null,
        edit: sourceId && bytes !== null && editJson ? (JSON.parse(editJson) as ImageEdit) : null,
      }));
  }

  rename(playerId: string, imageId: string, name: string) {
    const r = this.app.db.prepare('UPDATE library_images SET name = ? WHERE player_id = ? AND image_id = ?').run(name, playerId, imageId);
    if (!r.changes) throw new HttpError(404, 'NOT_FOUND', 'Image not found in your library');
  }

  /** Removes an image the player's decks no longer use. The file stays while anything else still references it. */
  remove(playerId: string, imageId: string) {
    if (!this.holds(playerId, imageId)) throw new HttpError(404, 'NOT_FOUND', 'Image not found in your library');
    const u = this.usage(playerId).get(imageId);
    if (u && (u.cards || u.deckBacks || u.dice)) {
      const parts = [u.cards && `${u.cards} card${u.cards === 1 ? '' : 's'}`, u.deckBacks && `${u.deckBacks} deck back${u.deckBacks === 1 ? '' : 's'}`].filter(Boolean);
      const decks = parts.length ? `${parts.join(' and ')} in ${u.decks} deck${u.decks === 1 ? '' : 's'}` : '';
      const dice = u.dice ? `${u.dice} ${u.dice === 1 ? 'die' : 'dice'}` : '';
      throw new HttpError(409, 'IN_USE', `Used by ${[decks, dice].filter(Boolean).join(', and by ')}`);
    }
    const src = this.entry(playerId, imageId)?.sourceId;
    this.app.db.prepare('DELETE FROM library_images WHERE player_id = ? AND image_id = ?').run(playerId, imageId);
    if (src) this.app.images.gcSources([src]); // card-image-editing: its original goes once nothing refers to it
    // Drop first-uploader ownership too, so the file can be collected once nothing references it.
    this.app.db.prepare('UPDATE images SET owner_id = NULL WHERE id = ? AND owner_id = ?').run(imageId, playerId);
    this.app.images.gc(0, imageId);
  }

  async routes(http: FastifyInstance) {
    const auth = (req: any) => this.app.auth(req)!;
    http.get('/api/library/images', async (req) => this.list(auth(req).id, String((req.query as any).exceptDeck ?? '') || undefined));
    http.patch('/api/library/images/:id', async (req) => {
      const me = auth(req);
      const p = RenameLibraryImage.safeParse(req.body);
      if (!p.success) throw new HttpError(400, 'BAD_NAME', 'Use a name of 1 to 100 characters');
      this.rename(me.id, (req.params as any).id, p.data.name);
      return { ok: true };
    });
    http.delete('/api/library/images/:id', async (req) => {
      this.remove(auth(req).id, (req.params as any).id);
      return { ok: true };
    });
    // card-image-editing: the original (owner only), an edit from it, and deleting originals
    http.get('/api/library/images/:id/original', async (req, reply) => {
      const ent = this.entry(auth(req).id, (req.params as any).id);
      if (!ent?.sourceId || !this.app.images.sourceExists(ent.sourceId)) throw new HttpError(404, 'NO_ORIGINAL', 'No original kept for this image');
      reply.header('cache-control', 'private, max-age=31536000, immutable');
      return reply.type('image/webp').send(fs.createReadStream(this.app.images.sourceFile(ent.sourceId)));
    });
    http.post('/api/library/images/:id/edit', async (req) => {
      const p = ImageEditSchema.safeParse(req.body);
      if (!p.success) throw new HttpError(400, 'BAD_EDIT', 'Not a valid crop');
      return this.editImage(auth(req).id, (req.params as any).id, p.data);
    });
    // dice-images: the picture a die side is cut from, and cutting the square
    const own = (req: any) => {
      const id = (req.params as any).id as string;
      const me = auth(req).id;
      const ent = this.entry(me, id);
      if (!ent || !this.app.images.exists(id)) throw new HttpError(404, 'NOT_FOUND', 'Image not found in your library');
      return { id, me, sourceId: ent.sourceId };
    };
    http.get('/api/library/images/:id/die-source', async (req, reply) => {
      const o = own(req);
      return reply.type('image/webp').send(await this.app.images.dieSource(o.id, o.sourceId));
    });
    http.post('/api/library/images/:id/die', async (req) => {
      const o = own(req);
      const p = DieCropSchema.safeParse(req.body);
      if (!p.success) throw new HttpError(400, 'BAD_CROP', 'Not a valid crop');
      return { id: await this.app.images.renderDie(await this.app.images.dieSource(o.id, o.sourceId), p.data, o.me) };
    });
    http.post('/api/library/images/:id/autocrop', async (req) => ({
      image: await this.autocropImage(auth(req).id, (req.params as any).id),
    }));
    http.post('/api/library/images/:id/uncropped', async (req) => ({
      image: await this.uncroppedImage(auth(req).id, (req.params as any).id),
    }));
    http.post('/api/library/originals/delete', async (req) => {
      const p = DeleteOriginals.safeParse(req.body);
      if (!p.success) throw new HttpError(400, 'BAD_REQUEST', 'Name the images whose originals to delete');
      return { deleted: this.deleteOriginals(auth(req).id, p.data.images) };
    });
  }
}
