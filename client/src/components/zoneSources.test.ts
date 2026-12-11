import { describe, expect, it } from 'vitest';
import { zoneSources } from './zoneSources';

const def = (id: string, img?: string) => ({
  id,
  name: id,
  count: 1,
  metadata: {},
  ...(img ? { frontImageId: img } : {}),
});
const card = (h: string, def?: string, known = true) => ({
  h,
  faceUp: known,
  known,
  ...(def ? { deck: 'd', def } : {}),
});
const zone = (id: string, name: string, cards: unknown[], seatId: string | null = null) => ({
  id,
  name,
  seatId,
  cards,
});

describe('pick-colour-from-table: zoneSources', () => {
  const view = {
    me: { seatId: 's1' },
    seats: [
      { id: 's1', name: 'Dave' },
      { id: 's2', name: 'Sam' },
    ],
    decks: [{ id: 'd', defs: [def('a', 'img-a'), def('b', 'img-b'), def('plain')] }],
    zones: [
      zone('draw', 'Draw', [card('x1', undefined, false), card('x2', undefined, false)]),
      zone('table', 'Table', [card('t1', 'b'), card('t2', 'plain'), card('t3', 'a')]),
      zone('h1', 'Hand', [card('m1', 'a')], 's1'),
      zone('h2', 'Hand', [card('o1', undefined, false)], 's2'),
      zone('p2', 'Front', [card('o2', 'b')], 's2'),
    ],
  } as never;
  it('lists zones with visible image cards, in board order, cards in zone order', () => {
    expect(zoneSources(view).map((s) => [s.id, s.name, s.defs.map((d) => d.id)])).toEqual([
      ['z:table', 'Table', ['b', 'a']],
      ['z:h1', 'Hand · you', ['a']],
      ['z:p2', 'Front · Sam', ['b']],
    ]);
  });
  it('leaves out face-down piles and other players’ hidden hands', () => {
    const ids = zoneSources(view).map((s) => s.id);
    expect(ids).not.toContain('z:draw');
    expect(ids).not.toContain('z:h2');
  });
});
