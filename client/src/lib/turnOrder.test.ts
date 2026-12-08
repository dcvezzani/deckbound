import { describe, it, expect } from 'vitest';
import { turnOrder } from './turnOrder';

const seat = (id: string, playerId: string | null = id) => ({ id, playerId });
const seats = [seat('alex'), seat('sam'), seat('kim'), seat('lee')];
const ids = (xs: { id: string }[]) => xs.map((x) => x.id);

describe('turnOrder', () => {
  it('starts at the active seat and wraps', () => {
    expect(ids(turnOrder(seats, 'lee', 1))).toEqual(['lee', 'alex', 'sam', 'kim']);
  });
  it('follows a reversed direction', () => {
    expect(ids(turnOrder(seats, 'alex', -1))).toEqual(['alex', 'lee', 'kim', 'sam']);
  });
  it('skips empty seats', () => {
    const s = [seat('alex'), seat('empty', null), seat('kim')];
    expect(ids(turnOrder(s, 'kim', 1))).toEqual(['kim', 'alex']);
  });
  it('keeps seat order without an active seat', () => {
    expect(ids(turnOrder(seats, null, 1))).toEqual(['alex', 'sam', 'kim', 'lee']);
  });
});
