/**
 * dice-zones, custom-dice: the dice a zone holds, which of them a player rolls, and how a roll reads. A zone holds
 * entries (a number of equal dice); a die is named by its entry's key and its number in it ("d6-2"), so the same names
 * work on every copy of a one-per-player zone, in setups and in saved zones.
 */
import { z } from 'zod';
import { ImageIdSchema } from './cards.js';

/** The most dice one zone holds. */
export const DICE_MAX = 20;
export const SIDES_MIN = 2;
/** Any number of sides, up to a guard against typing mistakes. */
export const SIDES_MAX = 1000;
/** The most a zone's dice may take as JSON (messages have a limit). */
export const DICE_JSON_MAX = 300_000;
/** A text side's length; an emoji counts as one. */
export const FACE_TEXT_MAX = 4;
export const DIE_COLOR = '#fbf7ea';
export const GLYPH_COLOR = '#1d1a14';

/** The icons a side can show (drawn by the client). */
export const DIE_ICONS = [
  'heart', 'heart-break', 'star', 'lightning', 'skull', 'shield', 'sword', 'axe', 'hand-fist', 'fire',
  'drop', 'snowflake', 'wind', 'leaf', 'sun', 'moon', 'sparkle', 'crown', 'trophy', 'coin',
  'gift', 'key', 'lock', 'eye', 'magic-wand', 'flask', 'scroll', 'book', 'bomb', 'hammer',
  'gear', 'hourglass', 'flag', 'target', 'anchor', 'boat', 'castle-turret', 'house', 'footprints', 'horse',
  'paw-print', 'bird', 'fish', 'bug', 'ghost', 'smiley', 'smiley-sad', 'arrow-up', 'arrow-down', 'arrow-left',
  'arrow-right', 'arrows-clockwise', 'plus', 'minus', 'check', 'x', 'question', 'prohibit', 'circle', 'square',
  'triangle', 'diamond', 'spade', 'club',
] as const;
export type DieIcon = (typeof DIE_ICONS)[number];

/** What people see as separate characters: an emoji is one. */
export function charsOf(text: string): string[] {
  const Seg = (Intl as { Segmenter?: typeof Intl.Segmenter }).Segmenter;
  return Seg ? [...new Seg().segment(text)].map((s) => s.segment) : Array.from(text);
}

const color = z.string().regex(/^#[0-9a-fA-F]{6}$/);
const sides = z.number().int().min(SIDES_MIN).max(SIDES_MAX);
const faceValue = z.number().int().min(-9999).max(9999);
const faceName = z.string().trim().min(1).max(40);
/** dice-images: which square of the library image (its original, turned) a side shows. */
export const DieCropSchema = z.object({
  rotate: z.union([z.literal(0), z.literal(90), z.literal(180), z.literal(270)]),
  x: z.number().int().min(0).max(40000),
  y: z.number().int().min(0).max(40000),
  size: z.number().int().min(8).max(40000),
});
export type DieCrop = z.infer<typeof DieCropSchema>;

/** die-side-colors: a side's own colors; one it doesn't set is the die's. */
const sideColor = { color: color.optional(), glyph: color.optional() };

/** What a side shows: a number, or a glyph with a name and maybe a number that counts. */
export const FaceSchema = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('number'), value: faceValue, ...sideColor }),
  z.object({
    kind: z.literal('text'),
    text: z.string().trim().min(1).max(60).refine((t) => charsOf(t).length <= FACE_TEXT_MAX, { message: `A side's text has up to ${FACE_TEXT_MAX} characters` }),
    name: faceName,
    value: faceValue.optional(),
    ...sideColor,
  }),
  z.object({ kind: z.literal('icon'), icon: z.enum(DIE_ICONS), name: faceName, value: faceValue.optional(), ...sideColor }),
  z.object({
    kind: z.literal('image'),
    /** The side's own square image. */
    diceImageId: ImageIdSchema,
    /** In My dice only: the library image and square it was cut from, to crop it again. */
    fromImageId: ImageIdSchema.optional(),
    crop: DieCropSchema.optional(),
    name: faceName,
    value: faceValue.optional(),
    ...sideColor,
  }),
]);
export type Face = z.infer<typeof FaceSchema>;

/** Sides that differ from their plain number, by side (1 up). */
const FacesSchema = z.record(z.string().regex(/^[1-9]\d{0,3}$/), FaceSchema);
export type Faces = z.infer<typeof FacesSchema>;

/** A player's own die design (My dice), without its name. */
export const DieDesignSchema = z.object({ sides, color, glyph: color, faces: FacesSchema });
export type DieDesign = z.infer<typeof DieDesignSchema>;
export interface SavedDie {
  id: string;
  name: string;
  def: DieDesign;
  updatedAt: number;
}

/** Some equal dice in a zone: plain, or a copy of a design. */
export const DieEntrySchema = z.object({
  key: z.string().regex(/^[a-z0-9]{1,12}$/),
  sides,
  count: z.number().int().min(1).max(DICE_MAX),
  color: color.optional(),
  glyph: color.optional(),
  design: z.object({ name: faceName, faces: FacesSchema }).optional(),
});
export type DieEntry = z.infer<typeof DieEntrySchema>;

const dieId = z.string().regex(/^[a-z0-9]{1,12}-([1-9]|1\d|20)$/);
/** A roll's or a player's dice. */
export const DiceListSchema = z.array(dieId).max(DICE_MAX);

/** The dice a zone holds, and its table default: the dice picked for players who have not chosen their own. */
export interface DiceSet {
  dice: DieEntry[];
  preset?: string[];
}

/** Dice zones first held only counts by kind ({ counts: { d6: 2 } }); their dice keep the same names as entries. */
export function asDiceSet(raw: unknown): unknown {
  const r = raw as { dice?: unknown; counts?: Record<string, unknown>; preset?: unknown } | null | undefined;
  if (!r || typeof r !== 'object' || r.dice || !r.counts) return raw;
  const dice = [4, 6, 8, 10, 12, 20].flatMap((n) => (r.counts![`d${n}`] ? [{ key: `d${n}`, sides: n, count: r.counts![`d${n}`] }] : []));
  return { dice, ...(r.preset ? { preset: r.preset } : {}) };
}

export const DiceSetSchema: z.ZodType<DiceSet, z.ZodTypeDef, unknown> = z.preprocess(
  asDiceSet,
  z
    .object({ dice: z.array(DieEntrySchema).min(1).max(DICE_MAX), preset: DiceListSchema.optional() })
    .refine((d) => diceTotal(d) <= DICE_MAX, { message: `A dice zone holds 1 to ${DICE_MAX} dice` })
    .refine((d) => new Set(d.dice.map((e) => e.key)).size === d.dice.length, { message: 'Two dice entries have the same key' })
    .refine((d) => JSON.stringify(d).length <= DICE_JSON_MAX, { message: 'These dice have too many custom sides for one zone; use fewer designs' }),
);

/** A zone's most recent roll. Names are kept, so the line still reads after someone leaves. */
export interface DiceRoll {
  /** Which roll this is (the log's sequence), so a repeated result still counts as a new roll. */
  seq: number;
  by: string;
  byName: string;
  /** Rolled for another player. */
  forName?: string;
  dice: string[];
  /** The side each die came up on (1 up). */
  values: number[];
  /** What came up, in words, as the dice were then (missing on rolls from before custom-dice). */
  text?: string;
}

/** zone (or per-player group) id -> player id -> the dice they picked; no entry = the table default, empty = all. */
export type DicePicks = Record<string, Record<string, string[]>>;

export const DEFAULT_DICE: DiceSet = { dice: [{ key: 'd6', sides: 6, count: 2 }] };

export const diceTotal = (set: Pick<DiceSet, 'dice'>): number => set.dice.reduce((n, e) => n + e.count, 0);

/** Every die in the set, in the order of its entries. */
export function diceIds(set: DiceSet): string[] {
  return set.dice.flatMap((e) => Array.from({ length: e.count }, (_, i) => `${e.key}-${i + 1}`));
}

const keyOf = (id: string) => id.slice(0, id.lastIndexOf('-'));
export const entryOf = (set: DiceSet, id: string): DieEntry | undefined => set.dice.find((e) => e.key === keyOf(id));
/** "House die", or "d7" for a plain die. */
export const entryName = (e: Pick<DieEntry, 'sides' | 'design'>): string => e.design?.name ?? `d${e.sides}`;

/** What a side shows: its own face, or its plain number. */
export const faceOf = (faces: Faces | undefined, side: number): Face => faces?.[side] ?? { kind: 'number', value: side };
/** die-side-colors: the colors a side is drawn in (null = no side is up yet: the die's). */
export const sideColors = (die: Pick<DieEntry, 'color' | 'glyph'>, face: Face | null): Pick<DieEntry, 'color' | 'glyph'> => ({
  color: face?.color ?? die.color,
  glyph: face?.glyph ?? die.glyph,
});
/** "4", "Lightning" or "Heart (2)" */
export function faceLabel(f: Face): string {
  if (f.kind === 'number') return String(f.value);
  return f.value === undefined ? f.name : `${f.name} (${f.value})`;
}

/** dice-images: the faces as a zone keeps them, without where their images came from. */
export function zoneFaces(faces: Faces): Faces {
  return Object.fromEntries(
    Object.entries(faces).map(([s, f]) => {
      if (f.kind !== 'image') return [s, f];
      const { fromImageId: _from, crop: _crop, ...rest } = f;
      return [s, rest];
    }),
  );
}

/** dice-images: the square images some faces show. */
export const faceImages = (faces: Faces): string[] => Object.values(faces).flatMap((f) => (f.kind === 'image' ? [f.diceImageId] : []));
export const dieImages = (set: DiceSet): string[] => set.dice.flatMap((e) => (e.design ? faceImages(e.design.faces) : []));

/** The given dice that the set has, once each, in the set's order. */
export function onlyDice(set: DiceSet, dice: readonly string[]): string[] {
  const want = new Set(dice);
  return diceIds(set).filter((id) => want.has(id));
}

/** A key for a new entry of plain dice: "d6", else "d6b", "d6c" and so on. */
export function plainKey(set: DiceSet, sides: number): string {
  const taken = new Set(set.dice.map((e) => e.key));
  let key = `d${sides}`;
  for (let i = 11; taken.has(key); i++) key = `d${sides}${i.toString(36)}`;
  return key;
}

/** split-dice-colors: moves the last die of an entry of plain dice to its own entry right after it (null = it can't be). */
export function splitDie(set: DiceSet, key: string): { set: DiceSet; id: string; was: string } | null {
  const e = set.dice.find((x) => x.key === key);
  if (!e || e.design || e.count < 2) return null;
  const mine = { ...e, key: plainKey(set, e.sides), count: 1 };
  const was = `${key}-${e.count}`;
  const id = `${mine.key}-1`;
  const dice = set.dice.flatMap((x) => (x === e ? [{ ...e, count: e.count - 1 }, mine] : [x]));
  return { set: tidyDice({ dice, preset: set.preset?.map((x) => (x === was ? id : x)) }), id, was };
}

/** split-dice-colors: which of these dice a die was before (new id to old id), for dice that were split off. */
export const DiceFromSchema = z.record(dieId, dieId).refine((m) => Object.keys(m).length <= DICE_MAX, { message: 'Too many dice' });
/** What each die of `next` was in `old`, leaving out dice that are new. A die that was split off can't be two dice. */
export function diceBefore(old: DiceSet, next: DiceSet, from: Record<string, string> = {}): Map<string, string> {
  const had = new Set(diceIds(old));
  const ids = diceIds(next);
  const out = new Map<string, string>();
  const used = new Set<string>();
  for (const [id, was] of Object.entries(from))
    if (ids.includes(id) && had.has(was) && !used.has(was)) {
      out.set(id, was);
      used.add(was);
    }
  for (const id of ids) if (!out.has(id) && had.has(id) && !used.has(id)) out.set(id, id);
  return out;
}

/** Only the faces of sides the die has, without those that are just the side's number in the die's colors. */
export function tidyFaces(faces: Faces, n: number): Faces {
  return Object.fromEntries(Object.entries(faces).filter(([s, f]) => Number(s) <= n && !(f.kind === 'number' && f.value === Number(s) && !f.color && !f.glyph)));
}

/** The set in today's form, without empty entries, and a table default naming only its own dice. */
export function tidyDice(raw: DiceSet): DiceSet {
  const set = asDiceSet(raw) as DiceSet;
  const dice = set.dice
    .filter((e) => e.count > 0)
    .map((e) => (e.design ? { ...e, design: { ...e.design, faces: zoneFaces(tidyFaces(e.design.faces, e.sides)) } } : e));
  const preset = onlyDice({ dice }, set.preset ?? []);
  return preset.length ? { dice, preset } : { dice };
}

/** The dice picked for a player: their own selection, else the table default, else none. */
export function effectivePicks(set: DiceSet, own: readonly string[] | undefined): string[] {
  return onlyDice(set, own ?? set.preset ?? []);
}

/** No dice picked rolls them all. */
export function diceToRoll(set: DiceSet, picks: readonly string[]): string[] {
  const some = onlyDice(set, picks);
  return some.length ? some : diceIds(set);
}

/** "2d6 + 1d20 + 2 House die" */
export function diceName(set: DiceSet, dice: readonly string[]): string {
  const runs: { name: string; plain: boolean; n: number }[] = [];
  for (const id of onlyDice(set, dice)) {
    const e = entryOf(set, id)!;
    const name = entryName(e);
    const last = runs.at(-1);
    if (last && last.name === name && last.plain === !e.design) last.n++;
    else runs.push({ name, plain: !e.design, n: 1 });
  }
  return runs.map((r) => (r.plain ? `${r.n}${r.name}` : `${r.n} ${r.name}`)).join(' + ');
}

/**
 * "2d6: 4 + 6 = 10", "1d20: 17", "2 House die: Lightning + Heart (2) = 2", or "2 House die: Lightning, Shield" when no
 * side that came up has a number. `dice` are in the set's order.
 */
export function rollText(set: DiceSet, dice: readonly string[], values: readonly number[]): string {
  const faces = dice.map((id, i) => faceOf(entryOf(set, id)?.design?.faces, values[i]));
  const counted = faces.some((f) => f.value !== undefined);
  const total = faces.reduce((n, f) => n + (f.value ?? 0), 0);
  return `${diceName(set, dice)}: ${faces.map(faceLabel).join(counted ? ' + ' : ', ')}${counted && faces.length > 1 ? ` = ${total}` : ''}`;
}

/** "Dave rolled 2d6: 4 + 6 = 10" or "Dave rolled for Sam: 2d6: 4 + 6 = 10" */
export function rollLine(roll: Pick<DiceRoll, 'byName' | 'forName' | 'dice' | 'values' | 'text'>): string {
  let text = roll.text;
  if (text === undefined) {
    // a roll from before custom-dice: plain dice, named by their kind
    const keys = [...new Set(roll.dice.map(keyOf))];
    text = rollText({ dice: keys.map((key) => ({ key, sides: Number(key.slice(1)) || 6, count: DICE_MAX })) }, roll.dice, roll.values);
  }
  return `${roll.byName} rolled ${roll.forName ? `for ${roll.forName}: ` : ''}${text}`;
}
