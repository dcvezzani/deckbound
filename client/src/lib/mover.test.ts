import { describe, it, expect } from 'vitest';
import { initialsOf, moverOf } from './mover';

describe('out-of-turn-play: mover badge', () => {
  it('initials', () => {
    expect(initialsOf('Sam')).toBe('S');
    expect(initialsOf('mary jane watson')).toBe('MJ');
    expect(initialsOf('  ')).toBe('?');
  });
  it('none for my own cards or unknown seats', () => {
    const view = {
      me: { seatId: 's1' },
      seats: [
        { id: 's1', name: 'Dave', color: '#2255ff' },
        { id: 's2', name: 'Sam', color: '#ffee00' },
      ],
    } as any;
    expect(moverOf(view, { h: 'a', faceUp: true, known: true, by: 's1' })).toBeUndefined();
    expect(moverOf(view, { h: 'a', faceUp: true, known: true })).toBeUndefined();
    expect(moverOf(view, { h: 'a', faceUp: true, known: true, by: 's9' })).toBeUndefined();
    expect(moverOf(view, { h: 'a', faceUp: false, known: false, by: 's2' })).toMatchObject({
      initials: 'S',
      color: '#ffee00',
      ink: '#111',
    });
  });
});
