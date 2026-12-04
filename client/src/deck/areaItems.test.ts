import { describe, expect, it } from 'vitest';
import type { TableView } from '@vct/shared';
import { areaItems, areaZones } from './store';

const seats = ['dave', 'joe'];
const player = (group: string, seat: string) => ({
  id: `${group}-${seat}`,
  kind: 'player',
  group,
  seatId: seat,
  name: group,
  cards: [],
});
const view = (slots: string[]) =>
  ({
    seats: seats.map((id) => ({ id, name: id })),
    zones: [
      { id: 'stock', kind: 'shared', name: 'Stock', cards: [] },
      ...['P1', 'P2', 'Tricks'].flatMap((g) => seats.map((s) => player(g, s))),
    ],
    areas: [{ id: 'main', name: 'Main', slots }],
  }) as unknown as TableView;

const shape = (v: TableView, seat: string) =>
  areaItems(v, 'main', seat).map((it) =>
    it.kind === 'players'
      ? it.groups.map((g) => `${g.slot}=${g.zones.map((z) => z.id).join('+')}`)
      : it.kind === 'zone'
        ? it.zone.id
        : it.kind,
  );

describe('area items shown by player', () => {
  it("puts the shown player's copies in one block, which follows the side shown", () => {
    const v = view(['P1', 'P2']);
    expect(shape(v, 'dave')).toEqual([['P1=P1-dave', 'P2=P2-dave']]);
    expect(shape(v, 'joe')).toEqual([['P1=P1-joe', 'P2=P2-joe']]);
  });
  it('mixes pinned, viewed and every-player copies in one run', () => {
    expect(shape(view(['P1:joe', 'P2', 'Tricks:*']), 'dave')).toEqual([
      ['P1:joe=P1-joe', 'P2=P2-dave', 'Tricks:*=Tricks-dave+Tricks-joe'],
    ]);
  });
  it('shows a lone per-player zone as a block, and shared zones split runs', () => {
    expect(shape(view(['Tricks']), 'dave')).toEqual([['Tricks=Tricks-dave']]);
    expect(shape(view(['P1', 'stock', 'P2']), 'dave')).toEqual([['P1=P1-dave'], 'stock', ['P2=P2-dave']]);
    expect(areaZones(view(['P1', 'stock', 'P2']), 'main', 'dave').map((z) => z.id)).toEqual([
      'P1-dave',
      'stock',
      'P2-dave',
    ]);
  });
});
