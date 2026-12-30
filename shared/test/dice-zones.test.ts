import { describe, expect, it } from 'vitest';
import { diceBefore, splitDie } from '@vct/shared';
import {
  ActionSchema,
  DiceSetSchema,
  checkSetup,
  diceIds,
  effectivePicks,
  expandSetup,
  rollText,
  tidyDice,
  type AnyAction,
  type DiceSet,
  type TableEngine,
  type Zone,
} from '@vct/shared';
import { ALEX, KIM, SAM, ctx, seqRng, setup, zoneByName } from './helpers.js';

const D: DiceSet = {
  dice: [
    { key: 'd6', sides: 6, count: 3 },
    { key: 'd20', sides: 20, count: 1 },
  ],
};
const d6 = (count: number) => ({ dice: [{ key: 'd6', sides: 6, count }] });

function table(dice: DiceSet = D, perPlayer = false) {
  const { eng, deckZone } = setup([SAM]);
  const area = eng.state.areas[0].id;
  const act = (a: AnyAction, who = ALEX, over = {}) => eng.dispatch(a, who.playerId, ctx(over));
  act({ type: 'areaEdit', area, on: true });
  act({ type: 'zoneAdd', name: 'Dice', layout: 'dice', dice, perPlayer, area });
  const seat = (p: { playerId: string }) => eng.state.seats.find((s) => s.playerId === p.playerId)!.id;
  const copy = (p: { playerId: string }) =>
    Object.values(eng.state.zones).find((z) => z.name === 'Dice' && z.seatId === seat(p))!;
  const zone = (): Zone => zoneByName(eng.state, 'Dice');
  return { eng, act, area, deckZone, seat, copy, zone };
}
const last = (eng: TableEngine) => eng.state.log.at(-1)!.text;
const code = (f: () => unknown) => {
  try {
    f();
  } catch (e) {
    return (e as { code?: string }).code;
  }
  return 'ok';
};

describe('dice-zones: the dice', () => {
  it('names each die, tidies a set and resolves picks: own, then the table default, then none', () => {
    expect(diceIds(D)).toEqual(['d6-1', 'd6-2', 'd6-3', 'd20-1']);
    expect(tidyDice({ ...d6(1), preset: ['d20-1', 'd6-1'] })).toEqual({ ...d6(1), preset: ['d6-1'] });
    const set = { ...D, preset: ['d20-1'] };
    expect(effectivePicks(set, undefined)).toEqual(['d20-1']);
    expect(effectivePicks(set, [])).toEqual([]);
    expect(effectivePicks(D, undefined)).toEqual([]);
    expect(rollText(D, ['d6-1', 'd6-2', 'd20-1'], [4, 6, 17])).toBe('2d6 + 1d20: 4 + 6 + 17 = 27');
    expect(rollText(D, ['d20-1'], [17])).toBe('1d20: 17');
  });

  it('a zone holds 1 to 20 dice', () => {
    expect(DiceSetSchema.safeParse(d6(20)).success).toBe(true);
    expect(
      DiceSetSchema.safeParse({ dice: [...d6(20).dice, { key: 'd4', sides: 4, count: 1 }] }).success,
    ).toBe(false);
    expect(DiceSetSchema.safeParse({ dice: [] }).success).toBe(false);
    expect(ActionSchema.safeParse({ type: 'diceRoll', zone: 'z', dice: ['d7-0'] }).success).toBe(false);
  });
});

describe('dice-zones: zones', () => {
  it('starts without values, refuses cards, and duplicates with its dice only', () => {
    const { eng, act, zone, deckZone, area } = table({ ...D, preset: ['d20-1'] });
    expect(zone().dice).toEqual({ ...D, preset: ['d20-1'] });
    expect(zone().diceValues).toBeUndefined();
    const card = eng.state.zones[deckZone].cards[0];
    expect(code(() => act({ type: 'move', cards: [card], to: zone().id }))).toBe('NOT_A_CARD_ZONE');
    act({ type: 'diceRoll', zone: zone().id });
    act({ type: 'zonesDuplicate', area, slots: [zone().id] });
    const dup = zoneByName(eng.state, 'Dice 2');
    expect(dup.dice).toEqual(zone().dice);
    expect(dup.diceValues).toBeUndefined();
    expect(dup.lastRoll).toBeUndefined();
  });

  it('only an empty zone that no deck returns to can become dice; it starts with 2 d6', () => {
    const { eng, act, deckZone } = table();
    expect(code(() => act({ type: 'zoneUpdate', zone: deckZone, layout: 'dice' }))).toBe('ZONE_NOT_EMPTY');
    const t = zoneByName(eng.state, 'Table').id;
    act({ type: 'move', cards: [...eng.state.zones[deckZone].cards], to: t });
    expect(code(() => act({ type: 'zoneUpdate', zone: deckZone, layout: 'dice' }))).toBe('DECK_HOME');
    const d = zoneByName(eng.state, 'Discard').id;
    act({ type: 'zoneUpdate', zone: d, layout: 'dice' });
    expect(eng.state.zones[d].dice).toEqual(d6(2));
    act({ type: 'zoneUpdate', zone: d, layout: 'pile' });
    expect(eng.state.zones[d].dice).toBeUndefined();
  });

  it('changing the dice keeps the values and picks of the dice that stay', () => {
    const { eng, act, zone } = table();
    act({ type: 'diceRoll', zone: zone().id }, ALEX, { rng: seqRng([3, 5, 1, 16]) });
    act({ type: 'dicePick', zone: zone().id, dice: ['d6-1', 'd20-1'] });
    act({ type: 'dicePick', zone: zone().id, dice: ['d20-1'] }, SAM);
    act({ type: 'zoneUpdate', zone: zone().id, dice: { ...d6(2), preset: ['d6-2'] } });
    expect(zone().diceValues).toEqual({ 'd6-1': 4, 'd6-2': 6 });
    // Alex keeps the d6; Sam's only pick is gone, so Sam is back on the table default
    expect(eng.state.dicePicks![zone().id]).toEqual({ [ALEX.playerId]: ['d6-1'] });
    act({ type: 'zoneRemove', zone: zone().id });
    expect(eng.state.dicePicks).toEqual({});
  });
});

describe('dice-zones: rolling', () => {
  it('rolls the picked dice and leaves the others; none picked rolls all', () => {
    const { eng, act, zone } = table();
    act({ type: 'diceRoll', zone: zone().id }, ALEX, { rng: seqRng([0, 1, 2, 16]) });
    expect(zone().diceValues).toEqual({ 'd6-1': 1, 'd6-2': 2, 'd6-3': 3, 'd20-1': 17 });
    expect(last(eng)).toBe('Alex rolled 3d6 + 1d20: 1 + 2 + 3 + 17 = 23');
    act({ type: 'dicePick', zone: zone().id, dice: ['d6-2', 'd6-1'] });
    const res = act({ type: 'diceRoll', zone: zone().id }, ALEX, { rng: seqRng([3, 5]) });
    expect(zone().diceValues).toEqual({ 'd6-1': 4, 'd6-2': 6, 'd6-3': 3, 'd20-1': 17 });
    expect(last(eng)).toBe('Alex rolled 2d6: 4 + 6 = 10');
    expect(res.anims).toEqual([
      { kind: 'roll', actor: ALEX.playerId, zone: zone().id, dice: ['d6-1', 'd6-2'] },
    ]);
  });

  it('the table default holds until a player picks; clearing means all; null returns to it', () => {
    const { act, zone } = table({ ...D, preset: ['d20-1'] });
    const rolled = (who = SAM) => {
      act({ type: 'diceRoll', zone: zone().id }, who);
      return zone().lastRoll!.dice;
    };
    expect(rolled()).toEqual(['d20-1']);
    act({ type: 'dicePick', zone: zone().id, dice: [] }, SAM);
    expect(rolled()).toHaveLength(4);
    expect(rolled(ALEX)).toEqual(['d20-1']);
    act({ type: 'dicePick', zone: zone().id, dice: null }, SAM);
    expect(rolled()).toEqual(['d20-1']);
  });

  it('rolls for another player with their picks, or other dice just once', () => {
    const { eng, act, zone, seat } = table();
    act({ type: 'dicePick', zone: zone().id, dice: ['d6-1', 'd6-2'] }, SAM);
    act({ type: 'diceRoll', zone: zone().id, as: seat(SAM) }, ALEX, { rng: seqRng([3, 5]) });
    expect(last(eng)).toBe('Alex rolled for Sam: 2d6: 4 + 6 = 10');
    act({ type: 'diceRoll', zone: zone().id, as: seat(SAM), dice: ['d20-1'] }, ALEX);
    expect(zone().lastRoll).toMatchObject({ byName: 'Alex', forName: 'Sam', dice: ['d20-1'] });
    expect(eng.state.dicePicks![zone().id][SAM.playerId]).toEqual(['d6-1', 'd6-2']);
    expect(code(() => act({ type: 'diceRoll', zone: zone().id, as: 'nobody' }))).toBe('NO_SEAT');
    expect(code(() => act({ type: 'diceRoll', zone: zone().id, dice: ['d12-1'] }))).toBe('DICE_CHANGED');
  });

  it('one per player: each copy has its own values, picks follow the player', () => {
    const { eng, act, copy, seat } = table(D, true);
    act({ type: 'dicePick', zone: copy(ALEX).id, dice: ['d6-1'] }, SAM);
    expect(code(() => act({ type: 'diceRoll', zone: copy(SAM).id }))).toBe('OTHERS_DICE');
    act({ type: 'diceRoll', zone: copy(ALEX).id, as: seat(SAM) }, ALEX, { rng: seqRng([4]) });
    expect(copy(SAM).diceValues).toEqual({ 'd6-1': 5 });
    expect(copy(ALEX).diceValues).toBeUndefined();
    // a new player gets the dice without anyone's values
    eng.dispatch({ type: 'seatJoin', player: KIM }, null, ctx());
    expect(copy(KIM).dice).toEqual(D);
    expect(copy(KIM).diceValues).toBeUndefined();
  });

  it('switching to one per player and back keeps the values on the actor’s copy', () => {
    const { act, area, zone, copy, eng } = table();
    act({ type: 'diceRoll', zone: zone().id });
    const v = zone().diceValues;
    act({ type: 'zoneSetPerPlayer', zone: zone().id, perPlayer: true, area });
    expect(copy(ALEX).diceValues).toEqual(v);
    expect(copy(SAM).diceValues).toBeUndefined();
    act({ type: 'zoneSetPerPlayer', zone: copy(SAM).id, perPlayer: false, area });
    expect(zoneByName(eng.state, 'Dice').diceValues).toEqual(v);
  });

  it('Strict: what counts is whose roll it is; picking is always allowed; spectators do neither', () => {
    const { eng, act, zone, seat } = table();
    act({ type: 'settings', turnRule: 'strict' });
    act({ type: 'setMode', mode: 'turn', active: seat(SAM) });
    const z = zone().id;
    expect(code(() => act({ type: 'diceRoll', zone: z }))).toBe('NOT_YOUR_TURN');
    expect(code(() => act({ type: 'diceRoll', zone: z, as: seat(ALEX) }, SAM))).toBe('NOT_YOUR_TURN');
    expect(code(() => act({ type: 'dicePick', zone: z, dice: ['d6-1'] }))).toBe('ok');
    expect(code(() => act({ type: 'diceRoll', zone: z, as: seat(SAM) }))).toBe('ok');
    eng.dispatch({ type: 'spectate', player: KIM }, null, ctx());
    expect(code(() => act({ type: 'dicePick', zone: z, dice: [] }, KIM))).toBe('SPECTATOR');
    expect(code(() => act({ type: 'diceRoll', zone: z }, KIM))).toBe('SPECTATOR');
  });
});

describe('dice-zones: undo, going back and reset', () => {
  it('a pick is not logged and leaves another player’s undo; undo keeps the pick; a roll cannot be undone', () => {
    const { eng, act, zone, deckZone } = table();
    const card = eng.state.zones[deckZone].cards[0];
    act({ type: 'move', cards: [card], to: zoneByName(eng.state, 'Table').id }, SAM);
    const n = eng.state.log.length;
    act({ type: 'dicePick', zone: zone().id, dice: ['d6-1'] });
    expect(eng.state.log).toHaveLength(n);
    expect(eng.canUndo(SAM.playerId, 1000)).toBe(true);
    act({ type: 'undo' }, SAM);
    expect(eng.state.zones[deckZone].cards[0]).toBe(card);
    expect(eng.state.dicePicks![zone().id][ALEX.playerId]).toEqual(['d6-1']);
    act({ type: 'diceRoll', zone: zone().id });
    expect(eng.canUndo(ALEX.playerId, 1000)).toBe(false);
  });

  it('going back restores the values and keeps the picks', () => {
    const { eng, act, zone } = table();
    act({ type: 'diceRoll', zone: zone().id }, ALEX, { rng: seqRng([0]) });
    const mark = eng.state.log.at(-1)!.id;
    act({ type: 'diceRoll', zone: zone().id }, ALEX, { rng: seqRng([5]) });
    act({ type: 'dicePick', zone: zone().id, dice: ['d20-1'] }, SAM);
    act({ type: 'rewind', to: mark });
    expect(zone().diceValues).toEqual({ 'd6-1': 1, 'd6-2': 1, 'd6-3': 1, 'd20-1': 1 });
    expect(eng.state.dicePicks![zone().id]).toEqual({ [SAM.playerId]: ['d20-1'] });
  });

  it('resetting the table clears the values, not the dice or picks', () => {
    const { eng, act, zone } = table();
    act({ type: 'dicePick', zone: zone().id, dice: ['d6-1'] });
    act({ type: 'diceRoll', zone: zone().id });
    act({ type: 'reset' });
    expect(zone()).toMatchObject({ dice: D });
    expect(zone().diceValues).toBeUndefined();
    expect(zone().lastRoll).toBeUndefined();
    expect(eng.state.dicePicks![zone().id][ALEX.playerId]).toEqual(['d6-1']);
  });
});

describe('dice-zones: setups', () => {
  const content = (z: object) =>
    ({
      name: 'Dicey',
      players: { min: 1, max: 4 },
      slots: [],
      homes: {},
      zones: [{ key: 'z1', name: 'Dice', layout: 'dice', down: 0, up: 0, ...z }],
      counters: [],
    }) as never;
  it('carry the dice and table default; dice zones are dealt no cards', () => {
    const dice = { ...D, preset: ['d20-1'] };
    const r = expandSetup(content({ dice }), { seats: [{ name: 'Alex' }], deckSizes: {} } as never);
    expect(r.ok && r.plan.zones[0]).toMatchObject({ layout: 'dice', dice });
    expect(checkSetup(content({ dice, down: 1 }))).toMatch(/cannot be dealt/);
    expect(checkSetup(content({ dice, layout: 'pile' }))).toMatch(/Only dice zones/);
  });
});

describe('split-dice-colors', () => {
  const two = d6(2) as DiceSet;
  it('moves the last die to its own entry right after, with its colors and its place in the table default', () => {
    const red = { dice: [{ key: 'd6', sides: 6, count: 3, color: '#ff0000' }, D.dice[1]], preset: ['d6-3', 'd20-1'] };
    const a = splitDie(red, 'd6')!;
    expect(a).toMatchObject({ id: 'd6b-1', was: 'd6-3' });
    expect(a.set).toEqual({
      dice: [{ ...red.dice[0], count: 2 }, { key: 'd6b', sides: 6, count: 1, color: '#ff0000' }, D.dice[1]],
      preset: ['d6b-1', 'd20-1'],
    });
    expect(splitDie(a.set, 'd6')!.set.dice.map((e) => [e.key, e.count])).toEqual([['d6', 1], ['d6c', 1], ['d6b', 1], ['d20', 1]]);
    expect(splitDie(red, 'd20')).toBeNull();
    expect(splitDie({ dice: [{ key: 'x1', sides: 6, count: 2, design: { name: 'House', faces: {} } }] }, 'x1')).toBeNull();
  });

  it('the die keeps its value and picks; one added in its place starts new; the roll still reads 2d6', () => {
    const { eng, act, zone } = table(two);
    act({ type: 'diceRoll', zone: zone().id }, ALEX, { rng: seqRng([3, 5]) });
    const [v1, v2] = [zone().diceValues!['d6-1'], zone().diceValues!['d6-2']];
    expect(v1).not.toBe(v2);
    act({ type: 'dicePick', zone: zone().id, dice: ['d6-1', 'd6-2'] }, SAM);
    act({ type: 'dicePick', zone: zone().id, dice: ['d6-2'] });
    const { set } = splitDie(two, 'd6')!;
    const dice = { dice: [{ ...set.dice[0], count: 2 }, { ...set.dice[1], color: '#0000ff' }] };
    act({ type: 'zoneUpdate', zone: zone().id, dice, diceFrom: { 'd6b-1': 'd6-2' } });
    expect(zone().diceValues).toEqual({ 'd6-1': v1, 'd6b-1': v2 });
    expect(eng.state.dicePicks![zone().id]).toEqual({ [SAM.playerId]: ['d6-1', 'd6b-1'], [ALEX.playerId]: ['d6b-1'] });
    act({ type: 'diceRoll', zone: zone().id }, SAM);
    expect(last(eng)).toMatch(/^Sam rolled 2d6: \d \+ \d = /);
  });

  it('works on every copy of a one-per-player zone, and an empty selection stays empty', () => {
    const { eng, act, copy, seat } = table(two, true);
    act({ type: 'diceRoll', zone: copy(ALEX).id }, ALEX, { rng: seqRng([1, 2]) });
    act({ type: 'diceRoll', zone: copy(SAM).id, as: seat(SAM) }, SAM, { rng: seqRng([4, 5]) });
    act({ type: 'dicePick', zone: copy(SAM).id, dice: [] }, SAM);
    const was = [copy(ALEX).diceValues!['d6-2'], copy(SAM).diceValues!['d6-2']];
    act({ type: 'zoneUpdate', zone: copy(ALEX).id, dice: splitDie(two, 'd6')!.set, diceFrom: { 'd6b-1': 'd6-2' } });
    expect([copy(ALEX).diceValues!['d6b-1'], copy(SAM).diceValues!['d6b-1']]).toEqual(was);
    expect(Object.values(eng.state.dicePicks!)).toEqual([{ [SAM.playerId]: [] }]);
  });

  it('ignores a map that names unknown dice or one die twice', () => {
    const next: DiceSet = { dice: [{ key: 'a', sides: 6, count: 2 }, { key: 'd6', sides: 6, count: 1 }] };
    expect([...diceBefore(two, next, { 'a-1': 'd6-2', 'a-2': 'd6-2', 'zz-1': 'd6-1' })]).toEqual([['a-1', 'd6-2'], ['d6-1', 'd6-1']]);
    expect([...diceBefore(two, next, { 'a-1': 'd20-1' })]).toEqual([['d6-1', 'd6-1']]);
  });
});
