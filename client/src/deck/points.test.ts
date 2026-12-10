import { describe, expect, it } from 'vitest';
import { pointTarget } from './points';

// point-out: where a point lands for a viewer
describe('pointTarget', () => {
  const view = {
    me: { seatId: 's3' },
    seats: [
      { id: 's1', playerId: 'dave', name: 'Dave' },
      { id: 's3', playerId: 'kim', name: 'Kim' },
    ],
    zones: [
      { id: 'table', name: 'Table', kind: 'shared', seatId: null, cards: [{ h: 't1' }] },
      { id: 'pub', name: 'Pool', kind: 'shared', seatId: null, cards: [{ h: 'p1' }] },
      { id: 'hand:s1', name: 'Hand', kind: 'hand', seatId: 's1', cards: [{ h: 'd1' }, { h: 'd2' }] },
    ],
    areas: [
      { id: 'main', name: 'Main', slots: ['table'] },
      { id: 'public', name: 'Public', slots: ['pub'] },
    ],
  } as unknown as Parameters<typeof pointTarget>[0];
  const look = (shown: string[], tabs: string[] = ['public']) => ({
    card: (h: string) => shown.includes(h),
    zone: (id: string) => shown.includes(id),
    tab: (id: string) => tabs.includes(id),
    currentArea: 'main',
  });

  it('the cards on screen, or the zone', () => {
    expect(pointTarget(view, { playerId: 'dave', handles: ['t1'] }, look(['t1']))).toEqual({
      kind: 'cards',
      handles: ['t1'],
    });
    expect(pointTarget(view, { playerId: 'dave', handles: [], zone: 'table' }, look(['table']))).toEqual({
      kind: 'zone',
      zone: 'table',
    });
  });
  it("a card or zone in another area: that area's tab, with a note", () => {
    expect(pointTarget(view, { playerId: 'dave', handles: ['p1'] }, look([]))).toEqual({
      kind: 'area',
      area: 'public',
      note: 'Dave points at a card in Public',
    });
    expect(pointTarget(view, { playerId: 'dave', handles: [], zone: 'pub' }, look([]))).toMatchObject({
      note: 'Dave points at Pool in Public',
    });
  });
  it("a card in the pointer's hand that does not show: their chip", () => {
    expect(pointTarget(view, { playerId: 'dave', handles: ['d2'], hand: 'hand:s1' }, look([]))).toEqual({
      kind: 'seat',
      seat: 's1',
      note: 'Dave points at a card in their hand',
    });
    expect(pointTarget(view, { playerId: 'dave', handles: [], hand: 'hand:s1' }, look([]))).toMatchObject({
      kind: 'seat',
    });
  });
  it('nothing to show: nothing', () => {
    expect(pointTarget(view, { playerId: 'dave', handles: ['gone'] }, look([]))).toBeNull();
  });
});
