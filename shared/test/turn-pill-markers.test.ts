import { describe, expect, it } from 'vitest';
import { nextSeat } from '@vct/shared';

describe('turn-pill-markers: the next player', () => {
  const seats = [
    { id: 's1', playerId: 'dave' },
    { id: 's2', playerId: null },
    { id: 's3', playerId: 'sam' },
    { id: 's4', playerId: 'jo' },
  ];
  it('is the next occupied seat in the turn direction, skipping empty seats', () => {
    expect(nextSeat({ seats, turn: { direction: 1 } }, 's1')).toBe('s3');
    expect(nextSeat({ seats, turn: { direction: 1 } }, 's4')).toBe('s1');
  });
  it('follows a reversal', () => {
    expect(nextSeat({ seats, turn: { direction: -1 } }, 's1')).toBe('s4');
  });
  it('a lone player is their own next', () => {
    expect(nextSeat({ seats: [{ id: 's1', playerId: 'dave' }], turn: { direction: 1 } }, 's1')).toBe('s1');
  });
});
