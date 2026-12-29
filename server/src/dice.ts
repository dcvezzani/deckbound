/**
 * custom-dice: each player's own die designs (private). A dice zone keeps a copy of the designs it holds, so nothing
 * here touches tables.
 */
import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { DieDesignSchema, tidyFaces, type DieDesign, type SavedDie } from '@vct/shared';
import type { App } from './app.js';
import { HttpError, randomId } from './util.js';

export const SAVED_DICE_MAX = 200;

interface Row {
  id: string;
  owner_id: string;
  name: string;
  def_json: string;
  updated_at: number;
}

export class MyDice {
  constructor(private app: App) {}

  private get db() {
    return this.app.db;
  }

  private view(r: Row): SavedDie {
    return { id: r.id, name: r.name, def: JSON.parse(r.def_json), updatedAt: r.updated_at };
  }

  list(owner: string): SavedDie[] {
    const rows = this.db.prepare('SELECT * FROM saved_dice WHERE owner_id = ? ORDER BY name COLLATE NOCASE').all(owner) as Row[];
    return rows.map((r) => this.view(r));
  }

  private own(id: string, owner: string): Row {
    const r = this.db.prepare('SELECT * FROM saved_dice WHERE id = ?').get(id) as Row | undefined;
    if (!r || r.owner_id !== owner) throw new HttpError(404, 'NO_DIE', 'That die is gone');
    return r;
  }

  private checkName(owner: string, name: string, exceptId = '') {
    if (this.db.prepare('SELECT 1 FROM saved_dice WHERE owner_id = ? AND name = ? AND id != ?').get(owner, name, exceptId))
      throw new HttpError(409, 'NAME_TAKEN', `You already have a die named ${name}`);
  }

  private json(def: DieDesign) {
    return JSON.stringify({ ...def, faces: tidyFaces(def.faces, def.sides) });
  }

  create(owner: string, name: string, def: DieDesign, at = Date.now()): SavedDie {
    this.app.images.checkDice(def, owner);
    this.checkName(owner, name);
    const n = (this.db.prepare('SELECT COUNT(*) AS n FROM saved_dice WHERE owner_id = ?').get(owner) as { n: number }).n;
    if (n >= SAVED_DICE_MAX) throw new HttpError(400, 'TOO_MANY_DICE', `You can save up to ${SAVED_DICE_MAX} dice; delete some first`);
    const id = 'sd' + randomId(10);
    this.db
      .prepare('INSERT INTO saved_dice (id, owner_id, name, def_json, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)')
      .run(id, owner, name, this.json(def), at, at);
    return this.view(this.own(id, owner));
  }

  update(id: string, owner: string, name: string, def: DieDesign, at = Date.now()): SavedDie {
    this.own(id, owner);
    this.app.images.checkDice(def, owner);
    this.checkName(owner, name, id);
    this.db.prepare('UPDATE saved_dice SET name = ?, def_json = ?, updated_at = ? WHERE id = ?').run(name, this.json(def), at, id);
    return this.view(this.own(id, owner));
  }

  remove(id: string, owner: string) {
    this.own(id, owner);
    this.db.prepare('DELETE FROM saved_dice WHERE id = ?').run(id);
  }

  async routes(http: FastifyInstance) {
    const auth = (req: any) => this.app.auth(req)!;
    const pid = (req: any) => (req.params as { id: string }).id;
    const Body = z.object({ name: z.string().trim().min(1).max(40), def: DieDesignSchema });
    http.get('/api/dice', async (req) => ({ dice: this.list(auth(req).id) }));
    http.post('/api/dice', async (req) => {
      const me = auth(req);
      const b = Body.parse(req.body);
      return this.create(me.id, b.name, b.def);
    });
    http.put('/api/dice/:id', async (req) => {
      const me = auth(req);
      const b = Body.parse(req.body);
      return this.update(pid(req), me.id, b.name, b.def);
    });
    http.delete('/api/dice/:id', async (req) => {
      this.remove(pid(req), auth(req).id);
      return { ok: true };
    });
  }
}
