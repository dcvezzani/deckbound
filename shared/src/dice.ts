/**
 * dice-zones: the dice a zone holds, which of them a player rolls, and how a roll reads. A die is named by its kind and
 * number ("d6-2"), so the same names work on every copy of a one-per-player zone, in setups and in saved zones.
 */
import { z } from 'zod';

export const DICE = ['d4', 'd6', 'd8', 'd10', 'd12', 'd20'] as const;
export type Die = (typeof DICE)[number];
/** The most dice one zone holds. */
export const DICE_MAX = 20;

const count = z.number().int().min(0).max(DICE_MAX).optional();
const dieId = z.string().regex(/^d(4|6|8|10|12|20)-([1-9]|1\d|20)$/);
/** A roll's or a player's dice. */
export const DiceListSchema = z.array(dieId).max(DICE_MAX);

/** The dice a zone holds, and its table default: the dice picked for players who have not chosen their own. */
export const DiceSetSchema = z
  .object({
    counts: z.object({ d4: count, d6: count, d8: count, d10: count, d12: count, d20: count }),
    preset: DiceListSchema.optional(),
  })
  .refine((d) => total(d.counts) >= 1 && total(d.counts) <= DICE_MAX, { message: `A dice zone holds 1 to ${DICE_MAX} dice` });
export type DiceSet = z.infer<typeof DiceSetSchema>;

/** A zone's most recent roll. Names are kept, so the line still reads after someone leaves. */
export interface DiceRoll {
  /** Which roll this is (the log's sequence), so a repeated result still counts as a new roll. */
  seq: number;
  by: string;
  byName: string;
  /** Rolled for another player. */
  forName?: string;
  dice: string[];
  values: number[];
}

/** zone (or per-player group) id -> player id -> the dice they picked; no entry = the table default, empty = all. */
export type DicePicks = Record<string, Record<string, string[]>>;

export const DEFAULT_DICE: DiceSet = { counts: { d6: 2 } };

function total(counts: Partial<Record<Die, number>>): number {
  return DICE.reduce((n, d) => n + (counts[d] ?? 0), 0);
}
export const diceTotal = (set: DiceSet): number => total(set.counts);

/** Every die in the set, smallest kind first. */
export function diceIds(set: DiceSet): string[] {
  return DICE.flatMap((d) => Array.from({ length: set.counts[d] ?? 0 }, (_, i) => `${d}-${i + 1}`));
}

export const dieKind = (id: string): Die => id.split('-')[0] as Die;
export const dieSides = (id: string): number => Number(dieKind(id).slice(1));

/** The given dice that the set has, once each, in the set's order. */
export function onlyDice(set: DiceSet, dice: readonly string[]): string[] {
  const want = new Set(dice);
  return diceIds(set).filter((id) => want.has(id));
}

/** The set without zero counts, and a table default naming only its own dice. */
export function tidyDice(set: DiceSet): DiceSet {
  const counts: DiceSet['counts'] = {};
  for (const d of DICE) if (set.counts[d]) counts[d] = set.counts[d];
  const preset = onlyDice({ counts }, set.preset ?? []);
  return preset.length ? { counts, preset } : { counts };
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

/** "2d6 + 1d20" */
export function diceName(dice: readonly string[]): string {
  return DICE.map((d) => [d, dice.filter((id) => dieKind(id) === d).length] as const)
    .filter(([, n]) => n)
    .map(([d, n]) => `${n}${d}`)
    .join(' + ');
}

/** "2d6: 4 + 6 = 10", or "1d20: 17" for one die. */
export function rollText(roll: Pick<DiceRoll, 'dice' | 'values'>): string {
  const sum = roll.values.reduce((a, b) => a + b, 0);
  return `${diceName(roll.dice)}: ${roll.values.join(' + ')}${roll.values.length > 1 ? ` = ${sum}` : ''}`;
}

/** "Dave rolled 2d6: 4 + 6 = 10" or "Dave rolled for Sam: 2d6: 4 + 6 = 10" */
export function rollLine(roll: Pick<DiceRoll, 'byName' | 'forName' | 'dice' | 'values'>): string {
  return `${roll.byName} rolled ${roll.forName ? `for ${roll.forName}: ` : ''}${rollText(roll)}`;
}
