import { describe, expect, it } from 'vitest';
import {
  ActionSchema,
  DICE_JSON_MAX,
  DiceSetSchema,
  DieDesignSchema,
  FaceSchema,
  SetupContentSchema,
  ZoneDefSchema,
  diceName,
  migrateState,
  rollLine,
  rollText,
  sideColors,
  tidyDice,
  tidyFaces,
  type AnyAction,
  type DiceSet,
  type Faces,
} from '@vct/shared';
import { ALEX, SAM, ctx, seqRng, setup, zoneByName } from './helpers.js';

const faces: Faces = {
  1: { kind: 'icon', icon: 'lightning', name: 'Lightning' },
  2: { kind: 'icon', icon: 'heart', name: 'Heart', value: 2 },
  3: { kind: 'text', text: '🛡️', name: 'Shield' },
};
const house = {
  key: 'xhouse',
  sides: 6,
  count: 2,
  color: '#112233',
  glyph: '#ffffff',
  design: { name: 'House die', faces },
};
const SET: DiceSet = { dice: [house, { key: 'd7', sides: 7, count: 1 }] };

function table(dice: DiceSet = SET) {
  const { eng } = setup([SAM]);
  const act = (a: AnyAction, who = ALEX, over = {}) => eng.dispatch(a, who.playerId, ctx(over));
  act({ type: 'areaEdit', area: eng.state.areas[0].id, on: true });
  act({ type: 'zoneAdd', name: 'Dice', layout: 'dice', dice, area: eng.state.areas[0].id });
  return { eng, act, zone: () => zoneByName(eng.state, 'Dice') };
}

describe('custom-dice: faces and results', () => {
  it('names sides and totals only what has a number', () => {
    const ids = ['xhouse-1', 'xhouse-2'];
    expect(rollText(SET, ids, [1, 2])).toBe('2 House die: Lightning + Heart (2) = 2');
    expect(rollText(SET, ids, [1, 3])).toBe('2 House die: Lightning, Shield');
    expect(rollText(SET, ids, [4, 1])).toBe('2 House die: 4 + Lightning = 4');
    expect(rollText(SET, ['xhouse-1'], [2])).toBe('1 House die: Heart (2)');
    expect(rollText(SET, ['xhouse-1', 'd7-1'], [3, 7])).toBe('1 House die + 1d7: Shield + 7 = 7');
  });

  it('dice of the same kind next to each other are named together', () => {
    const two: DiceSet = {
      dice: [
        { key: 'd6', sides: 6, count: 2, color: '#ff0000' },
        { key: 'd6b', sides: 6, count: 2, color: '#0000ff' },
      ],
    };
    expect(diceName(two, ['d6-1', 'd6-2', 'd6b-1'])).toBe('3d6');
  });

  it('checks sides, text length (an emoji is one character), icons and size', () => {
    const die = (sides: number) =>
      DieDesignSchema.safeParse({ sides, color: '#112233', glyph: '#ffffff', faces: {} }).success;
    expect([1, 2, 7, 1000, 1001, 2.5].map(die)).toEqual([false, true, true, true, false, false]);
    const text = (t: string) => FaceSchema.safeParse({ kind: 'text', text: t, name: 'x' }).success;
    expect([text('👨‍👩‍👧‍👦👍🏽⚔️🏴‍☠️'), text('MISS'), text('BLOCK'), text(' ')]).toEqual([true, true, false, false]);
    expect(FaceSchema.safeParse({ kind: 'icon', icon: 'nope', name: 'x' }).success).toBe(false);
    const big = Object.fromEntries(
      Array.from({ length: 1000 }, (_, i) => [i + 1, { kind: 'text', text: 'ABCD', name: 'n'.repeat(40) }]),
    );
    const entry = (key: string) => ({ key, sides: 1000, count: 1, design: { name: 'Big', faces: big } });
    expect(DiceSetSchema.safeParse({ dice: [entry('a')] }).success).toBe(true);
    const many = { dice: ['a', 'b', 'c', 'd', 'e'].map(entry) };
    expect(JSON.stringify(many).length).toBeGreaterThan(DICE_JSON_MAX);
    expect(DiceSetSchema.safeParse(many).success).toBe(false);
    expect(DiceSetSchema.safeParse({ dice: [entry('a'), entry('a')] }).success).toBe(false);
  });
});

describe('custom-dice: at the table', () => {
  it('rolls any number of sides, and the result still reads the same after the die is removed', () => {
    const { eng, act, zone } = table();
    act({ type: 'diceRoll', zone: zone().id }, ALEX, { rng: seqRng([0, 1, 6]) });
    expect(zone().diceValues).toEqual({ 'xhouse-1': 1, 'xhouse-2': 2, 'd7-1': 7 });
    const line = 'Alex rolled 2 House die + 1d7: Lightning + Heart (2) + 7 = 9';
    expect(eng.state.log.at(-1)!.text).toBe(line);
    act({ type: 'zoneUpdate', zone: zone().id, dice: { dice: [SET.dice[1]] } });
    expect(zone().diceValues).toEqual({ 'd7-1': 7 });
    expect(rollLine(zone().lastRoll!)).toBe(line);
  });

  it('new colors keep the values; fewer sides drop values that no longer exist and their faces', () => {
    const { act, zone } = table();
    act({ type: 'diceRoll', zone: zone().id }, ALEX, { rng: seqRng([5, 0, 6]) });
    act({
      type: 'zoneUpdate',
      zone: zone().id,
      dice: { dice: [{ ...house, color: '#ff0000' }, SET.dice[1]] },
    });
    expect(zone().diceValues).toEqual({ 'xhouse-1': 6, 'xhouse-2': 1, 'd7-1': 7 });
    act({ type: 'zoneUpdate', zone: zone().id, dice: { dice: [{ ...house, sides: 2 }] } });
    expect(zone().diceValues).toEqual({ 'xhouse-2': 1 });
    expect(Object.keys(zone().dice!.dice[0].design!.faces)).toEqual(['1', '2']);
  });
});

describe('custom-dice: dice zones from before', () => {
  const old = { counts: { d6: 3, d20: 1 }, preset: ['d20-1'] };
  const now = {
    dice: [
      { key: 'd6', sides: 6, count: 3 },
      { key: 'd20', sides: 20, count: 1 },
    ],
    preset: ['d20-1'],
  };

  it('a stored table keeps its dice, values, picks and last roll', () => {
    const { eng, act, zone } = table(now);
    act({ type: 'dicePick', zone: zone().id, dice: ['d6-1', 'd6-2'] });
    act({ type: 'diceRoll', zone: zone().id }, ALEX, { rng: seqRng([3, 5]) });
    const stored = structuredClone(eng.state);
    const z = zoneByName(stored, 'Dice');
    z.dice = old as never;
    delete z.lastRoll!.text;
    const s = migrateState(stored);
    const after = zoneByName(s, 'Dice');
    expect(after.dice).toEqual(now);
    expect(after.diceValues).toEqual({ 'd6-1': 4, 'd6-2': 6 });
    expect(s.dicePicks![after.id][ALEX.playerId]).toEqual(['d6-1', 'd6-2']);
    expect(rollLine(after.lastRoll!)).toBe('Alex rolled 2d6: 4 + 6 = 10');
  });

  it('setups, saved zones and actions with counts are read; a stored action replays', () => {
    const zone = { name: 'Dice', layout: 'dice', dice: old };
    expect(ZoneDefSchema.parse(zone).dice).toEqual(now);
    expect((ActionSchema.parse({ type: 'zoneAdd', ...zone }) as { dice: unknown }).dice).toEqual(now);
    const setupZone = { key: 'z1', ...zone, down: 0, up: 0 };
    const r = SetupContentSchema.parse({
      name: 'S',
      players: { min: 1, max: 2 },
      slots: [],
      homes: {},
      zones: [setupZone],
      counters: [],
    });
    expect(r.zones[0].dice).toEqual(now);
    expect(table(old as never).zone().dice).toEqual(now);
  });
});

describe('die-side-colors', () => {
  const die = { color: '#ffffff', glyph: '#000000' };
  it("a side uses its own colors, else the die's; before a roll the die's", () => {
    expect(sideColors(die, { kind: 'number', value: 1, glyph: '#ff0000' })).toEqual({ color: '#ffffff', glyph: '#ff0000' });
    expect(sideColors(die, { kind: 'number', value: 1 })).toEqual(die);
    expect(sideColors(die, null)).toEqual(die);
  });
  it('keeps a plain number that has a color, in a design and in a zone; refuses other colors', () => {
    const f: Faces = { 5: { kind: 'number', value: 5 }, 6: { kind: 'number', value: 6, color: '#ffd700' } };
    const kept = { 6: f[6] };
    expect(tidyFaces(f, 6)).toEqual(kept);
    const set: DiceSet = { dice: [{ key: 'x1', sides: 6, count: 1, design: { name: 'Gold', faces: f } }] };
    expect(tidyDice(DiceSetSchema.parse(set)).dice[0].design!.faces).toEqual(kept);
    expect(rollText(set, ['x1-1'], [6])).toBe(rollText({ dice: [{ ...set.dice[0], design: { name: 'Gold', faces: {} } }] }, ['x1-1'], [6]));
    for (const kind of [{ kind: 'number', value: 1 }, { kind: 'text', text: 'a', name: 'a' }, { kind: 'icon', icon: 'heart', name: 'h' }]) {
      expect(FaceSchema.safeParse({ ...kind, glyph: '#ff0000' }).data).toEqual({ ...kind, glyph: '#ff0000' });
      expect(FaceSchema.safeParse({ ...kind, glyph: 'red' }).success).toBe(false);
    }
  });
});
