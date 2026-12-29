import { expect, it } from 'vitest';
import type { ZoneView } from '@vct/shared';
import { zoneDefOf, zoneSummary } from './zoneDef';

it('dice-zones: a saved dice zone keeps its dice and table default, not what they read, and its summary names them', () => {
  const dice = {
    dice: [
      { key: 'd6', sides: 6, count: 2 },
      { key: 'd20', sides: 20, count: 1 },
    ],
    preset: ['d20-1'],
  };
  const def = zoneDefOf({
    id: 'z',
    kind: 'player',
    name: 'Dice',
    layout: 'dice',
    color: '#123456',
    cards: [],
    drop: 'default',
    snap: 'default',
    face: 'default',
    dice,
    diceValues: { 'd6-1': 4 },
    lastRoll: { seq: 1, by: 'p', byName: 'Dave', dice: ['d6-1'], values: [4] },
  } as unknown as ZoneView);
  expect(def).toEqual({ name: 'Dice', layout: 'dice', color: '#123456', perPlayer: true, dice });
  expect(zoneSummary(def)).toBe('Dice, 2d6 + 1d20, one per player');
});
