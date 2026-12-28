/**
 * bulk-card-edit: what several selected cards share, and applying an edit to all of them. Only the fields in the
 * patch change; every other field keeps each card's own value.
 */
import type { CardDef, LibraryImage, MetaType, MetaValue } from '@vct/shared';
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

/** Auto-crop fronts: the selected cards' distinct fronts, by what Auto-crop can do with them. */
export type FrontSort = { crop: string[]; edited: string[]; noOriginal: string[] };

export function sortFronts(
  cards: CardDef[],
  library: Pick<LibraryImage, 'id' | 'original' | 'edit'>[],
): FrontSort {
  const byId = new Map(library.map((i) => [i.id, i]));
  const out: FrontSort = { crop: [], edited: [], noOriginal: [] };
  const seen = new Set<string>();
  for (const c of cards) {
    const id = c.frontImageId;
    if (!id || seen.has(id)) continue;
    seen.add(id);
    const e = byId.get(id);
    if (!e?.original) out.noOriginal.push(id);
    else if (e.edit) out.edited.push(id);
    else out.crop.push(id);
  }
  return out;
}

/** The cards in `ids` with their fronts swapped by `fronts` (old image id → new). */
export function replaceFronts(cards: CardDef[], ids: Set<string>, fronts: Record<string, string>): CardDef[] {
  return cards.map((c) =>
    ids.has(c.id) && c.frontImageId && fronts[c.frontImageId]
      ? { ...c, frontImageId: fronts[c.frontImageId] }
      : c,
  );
}

/** reset-card-fronts: "Reset 6 fronts; 2 aren't cropped; 1 has no original" */
export function resetResult(r: { reset: number; notCropped: number; noOriginal: number }): string {
  const parts = [`Reset ${r.reset} front${r.reset === 1 ? '' : 's'}`];
  if (r.notCropped) parts.push(`${r.notCropped} ${r.notCropped === 1 ? "isn't" : "aren't"} cropped`);
  if (r.noOriginal) parts.push(`${r.noOriginal} ${r.noOriginal === 1 ? 'has' : 'have'} no original`);
  return parts.join('; ');
}

/** "Auto-cropped 7 fronts; 2 kept your crops; 1 has no original; 1 no card found" */
export function cropResult(r: {
  cropped: number;
  kept: number;
  noOriginal: number;
  notFound: number;
}): string {
  const parts = [`Auto-cropped ${r.cropped} front${r.cropped === 1 ? '' : 's'}`];
  if (r.kept) parts.push(`${r.kept} kept your crop${r.kept === 1 ? '' : 's'}`);
  if (r.noOriginal) parts.push(`${r.noOriginal} ${r.noOriginal === 1 ? 'has' : 'have'} no original`);
  if (r.notFound) parts.push(`${r.notFound} no card found`);
  return parts.join('; ');
}
