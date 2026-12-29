/**
 * zone-library: each player's saved zone definitions (private; no cards). A zone pulled into a table is a copy made
 * with zoneAdd, so nothing here touches tables.
 */
import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { SavedDefSchema, type SavedZone } from '@vct/shared';
import type { App } from './app.js';
import { HttpError, parseWithDice, randomId } from './util.js';

export const SAVED_ZONES_MAX = 200;

interface Row {
  id: string;
  owner_id: string;
  name: string;
  def_json: string;
  updated_at: number;
}

export class Zones {
  constructor(private app: App) {}

  private get db() {
    return this.app.db;
  }

  private view(r: Row): SavedZone {
    return { id: r.id, name: r.name, def: parseWithDice(r.def_json), updatedAt: r.updated_at };
  }

  list(owner: string): SavedZone[] {
    const rows = this.db.prepare('SELECT * FROM saved_zones WHERE owner_id = ? ORDER BY updated_at DESC, name').all(owner) as Row[];
    return rows.map((r) => this.view(r));
  }

  private own(id: string, owner: string): Row {
    const r = this.db.prepare('SELECT * FROM saved_zones WHERE id = ?').get(id) as Row | undefined;
    if (!r || r.owner_id !== owner) throw new HttpError(404, 'NO_ZONE', 'That saved zone is gone');
    return r;
  }

  private byName(owner: string, name: string) {
    return this.db.prepare('SELECT * FROM saved_zones WHERE owner_id = ? AND name = ?').get(owner, name) as Row | undefined;
  }

  save(owner: string, name: string, def: unknown, replace = false, at = Date.now()): SavedZone {
    // zone-library-groups: one zone or a group of zones
    const d = SavedDefSchema.parse(def);
    this.app.images.checkDice(d, owner);
    const taken = this.byName(owner, name);
    if (taken) {
      if (!replace) throw new HttpError(409, 'NAME_TAKEN', `You already have a zone named ${name}`);
      this.db.prepare('UPDATE saved_zones SET def_json = ?, updated_at = ? WHERE id = ?').run(JSON.stringify(d), at, taken.id);
      return this.view(this.own(taken.id, owner));
    }
    const n = (this.db.prepare('SELECT COUNT(*) AS n FROM saved_zones WHERE owner_id = ?').get(owner) as { n: number }).n;
    if (n >= SAVED_ZONES_MAX) throw new HttpError(400, 'TOO_MANY_ZONES', `You can save up to ${SAVED_ZONES_MAX} zones; delete some first`);
    const id = 'sz' + randomId(10);
    this.db
      .prepare('INSERT INTO saved_zones (id, owner_id, name, def_json, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)')
      .run(id, owner, name, JSON.stringify(d), at, at);
    return this.view(this.own(id, owner));
  }

  rename(id: string, owner: string, name: string, at = Date.now()): SavedZone {
    const r = this.own(id, owner);
    const taken = this.byName(owner, name);
    if (taken && taken.id !== id) throw new HttpError(409, 'NAME_TAKEN', `You already have a zone named ${name}`);
    this.db.prepare('UPDATE saved_zones SET name = ?, updated_at = ? WHERE id = ?').run(name, at, r.id);
    return this.view(this.own(id, owner));
  }

  remove(id: string, owner: string) {
    this.own(id, owner);
    this.db.prepare('DELETE FROM saved_zones WHERE id = ?').run(id);
  }

  async routes(http: FastifyInstance) {
    const auth = (req: any) => this.app.auth(req)!;
    const pid = (req: any) => (req.params as { id: string }).id;
    const name = z.string().trim().min(1).max(40);
    http.get('/api/zones', async (req) => ({ zones: this.list(auth(req).id) }));
    http.post('/api/zones', async (req) => {
      const me = auth(req);
      const body = z.object({ name, def: z.unknown(), replace: z.boolean().optional() }).parse(req.body);
      return this.save(me.id, body.name, body.def, body.replace);
    });
    http.patch('/api/zones/:id', async (req) => {
      const me = auth(req);
      const body = z.object({ name }).parse(req.body);
      return this.rename(pid(req), me.id, body.name);
    });
    http.delete('/api/zones/:id', async (req) => {
      this.remove(pid(req), auth(req).id);
      return { ok: true };
    });
  }
}
