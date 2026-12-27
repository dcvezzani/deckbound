/**
 * bulk-card-edit: what several selected cards share, and applying an edit to all of them. Only the fields in the
 * patch change; every other field keeps each card's own value.
 */
import type { CardDef, MetaType, MetaValue } from '@vct/shared';
import { toRows } from './cardPins';

export type Shared<T> = { mixed: false; value: T } | { mixed: true };
export type PropSummary = {
  key: string;
  /** null when the cards with this key disagree */
  type: MetaType | null;
  /** the value as the card form writes it ("a, b" for lists), null when mixed or not on every card */
  value: string | null;
  /** how many of the cards have the key */
  have: number;
};
export type BulkSummary = {
  total: number;
  name: Shared<string>;
  description: Shared<string>;
  back: Shared<string | undefined>;
  count: Shared<number>;
  props: PropSummary[];
};

export type BulkPatch = {
  /** one name for all, or numbered "<text> 1…N" in list order */
  name?: { text: string; number: boolean };
  /** '' clears the description */
  description?: string;
  /** an image id, or null to follow the deck's back */
  back?: string | null;
  count?: number;
  setProps?: Record<string, MetaValue>;
  removeProps?: string[];
};

function shared<T>(values: T[]): Shared<T> {
  return values.every((v) => v === values[0]) ? { mixed: false, value: values[0] } : { mixed: true };
}

export function summarize(cards: CardDef[]): BulkSummary {
  const keys: string[] = [];
  const rows = new Map<string, { type: MetaType; value: string }[]>();
  for (const c of cards)
    for (const r of toRows(c.metadata ?? {})) {
      if (!rows.has(r.key)) {
        rows.set(r.key, []);
        keys.push(r.key);
      }
      rows.get(r.key)!.push(r);
    }
  return {
    total: cards.length,
    name: shared(cards.map((c) => c.name)),
    description: shared(cards.map((c) => c.description ?? '')),
    back: shared(cards.map((c) => c.backImageId)),
    count: shared(cards.map((c) => c.count)),
    props: keys.map((key) => {
      const rs = rows.get(key)!;
      const t = shared(rs.map((r) => r.type));
      const v = shared(rs.map((r) => `${r.type}:${r.value}`));
      return {
        key,
        type: t.mixed ? null : t.value,
        value: !v.mixed && rs.length === cards.length ? rs[0].value : null,
        have: rs.length,
      };
    }),
  };
}

/** The cards with the patch applied to those in `ids` (in list order, for numbering). */
export function applyBulk(cards: CardDef[], ids: Set<string>, patch: BulkPatch): CardDef[] {
  let n = 0;
  return cards.map((c) => {
    if (!ids.has(c.id)) return c;
    n++;
    const out: CardDef = { ...c, metadata: { ...(c.metadata ?? {}) } };
    if (patch.name)
      out.name = (patch.name.number ? `${patch.name.text} ${n}` : patch.name.text).slice(0, 100);
    if (patch.description !== undefined) {
      if (patch.description.trim()) out.description = patch.description;
      else delete out.description;
    }
    if (patch.back !== undefined) {
      if (patch.back) out.backImageId = patch.back;
      else delete out.backImageId;
    }
    if (patch.count !== undefined) out.count = patch.count;
    for (const k of patch.removeProps ?? []) delete out.metadata[k];
    Object.assign(out.metadata, patch.setProps ?? {});
    return out;
  });
}
