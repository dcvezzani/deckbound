import { describe, expect, it } from 'vitest';
import { ActionError, type TableState } from '@vct/shared';
import { ALEX, SAM, run, setup, hand, zoneByName } from './helpers.js';

// switch-per-player: an existing zone switched between shared and one per player
const area = (s: TableState, name: string) => s.areas.find((a) => a.name === name)!;
const seatOf = (s: TableState, pid: string) => s.seats.find((x) => x.playerId === pid)!.id;
const top = (s: TableState, zid: string, n = 1) => s.zones[zid].cards.slice(0, n);
const code = (f: () => unknown) => {
  try {
    f();
  } catch (e) {
    return (e as ActionError).code;
  }
  return null;
};

function table(layout: 'spread' | 'free' = 'spread') {
  const { eng, deckZone } = setup([SAM]);
  let s = eng.state;
  const main = area(s, 'Main').id;
  s = run(s, { type: 'zoneAdd', name: 'Character', layout, area: main }, ALEX.playerId).state;
  const id = zoneByName(s, 'Character').id;
  return { s, main, id, deckZone };
}

describe('switch-per-player', () => {
  it('shared to one per player: copies for every seat, the cards in the editor’s copy, areas keep showing it', () => {
    const t = table();
    let s = t.s;
    const cards = top(s, t.deckZone, 2);
    s = run(s, { type: 'move', cards, to: t.id }, ALEX.playerId).state;
    s = run(s, { type: 'areaAdd', name: 'Other' }, ALEX.playerId).state;
    s = run(s, { type: 'areaEdit', area: area(s, 'Other').id, on: true }, ALEX.playerId).state;
    s = run(s, { type: 'slotAdd', area: area(s, 'Other').id, zone: t.id }, ALEX.playerId).state;
    s = run(s, { type: 'zoneSetPerPlayer', zone: t.id, perPlayer: true, area: t.main }, ALEX.playerId).state;
    const mine = s.zones[`${t.id}:${seatOf(s, ALEX.playerId)}`];
    const sams = s.zones[`${t.id}:${seatOf(s, SAM.playerId)}`];
    expect(s.zones[t.id]).toBeUndefined();
    expect(mine).toMatchObject({ kind: 'player', group: t.id, name: 'Character', layout: 'spread' });
    expect(mine.cards).toEqual(cards);
    expect(sams.cards).toEqual([]);
    expect(area(s, 'Main').slots).toContain(t.id);
    expect(area(s, 'Other').slots).toContain(t.id);
    expect(s.log.at(-1)!.text).toBe('Alex made Character one per player');
  });

  it('the copies choice and Show as apply to the edited area', () => {
    const t = table();
    const s = run(t.s, { type: 'zoneSetPerPlayer', zone: t.id, perPlayer: true, area: t.main, copies: 'all', as: 'zones' }, ALEX.playerId).state;
    expect(area(s, 'Main').slots).toContain(`${t.id}:*`);
    expect(area(s, 'Main').asZones).toEqual([`${t.id}:*`]);
  });

  it('one per player to shared: every copy’s cards gathered by seat order; slots of every copy become the zone', () => {
    const { eng, deckZone } = setup([SAM]);
    let s = eng.state;
    const main = area(s, 'Main').id;
    s = run(s, { type: 'zoneAdd', name: 'Bank', layout: 'spread', perPlayer: true, area: main, copies: 'all', as: 'zones' }, ALEX.playerId).state;
    const group = zoneByName(s, 'Bank').group!;
    const [a1, s1, s2] = top(s, deckZone, 3);
    s = run(s, { type: 'move', cards: [s1, s2], to: `${group}:${seatOf(s, SAM.playerId)}` }, ALEX.playerId).state;
    s = run(s, { type: 'move', cards: [a1], to: `${group}:${seatOf(s, ALEX.playerId)}` }, ALEX.playerId).state;
    s = run(s, { type: 'zoneSetPerPlayer', zone: `${group}:${seatOf(s, SAM.playerId)}`, perPlayer: false }, ALEX.playerId).state;
    expect(s.zones[group]).toMatchObject({ kind: 'shared', seatId: null, name: 'Bank' });
    expect(s.zones[group].group).toBeUndefined();
    expect(s.zones[group].cards).toEqual([a1, s1, s2]);
    expect(Object.values(s.zones).some((z) => z.group === group)).toBe(false);
    expect(area(s, 'Main').slots.filter((x) => x.startsWith(group))).toEqual([group]);
    expect(area(s, 'Main').asZones).toBeUndefined();
    expect(s.log.at(-1)!.text).toBe('Alex made Bank shared');
  });

  it('a free zone keeps its positions both ways', () => {
    const t = table('free');
    let s = t.s;
    const [c] = top(s, t.deckZone);
    s = run(s, { type: 'move', cards: [c], to: t.id, pos: { x: 0.4, y: 0.6 } }, ALEX.playerId).state;
    s = run(s, { type: 'zoneSetPerPlayer', zone: t.id, perPlayer: true, area: t.main }, ALEX.playerId).state;
    expect(s.zones[`${t.id}:${seatOf(s, ALEX.playerId)}`].pos[c]).toEqual({ x: 0.4, y: 0.6 });
    s = run(s, { type: 'zoneSetPerPlayer', zone: `${t.id}:${seatOf(s, ALEX.playerId)}`, perPlayer: false }, ALEX.playerId).state;
    expect(s.zones[t.id].pos[c]).toEqual({ x: 0.4, y: 0.6 });
  });

  it('hands are refused; the area’s lock is respected; a no-op changes nothing', () => {
    const t = table();
    expect(code(() => run(t.s, { type: 'zoneSetPerPlayer', zone: hand(t.s, ALEX.playerId).id, perPlayer: false }, ALEX.playerId))).toBe('HAND_ZONE');
    // Alex holds Main's lock (he added the zone): Sam cannot switch it
    expect(code(() => run(t.s, { type: 'zoneSetPerPlayer', zone: t.id, perPlayer: true }, SAM.playerId))).toBe('AREA_LOCKED');
    const before = t.s.log.length;
    expect(run(t.s, { type: 'zoneSetPerPlayer', zone: t.id, perPlayer: false }, ALEX.playerId).state.log.length).toBe(before);
  });
});
