import { describe, expect, it } from 'vitest';
import type { TableState } from '@vct/shared';
import { ALEX, SAM, ctx, run, setup, zoneByName } from './helpers.js';

// move-zone-groups: several zones of an area move together as one action
const area = (s: TableState, name: string) => s.areas.find((a) => a.name === name)!;
const names = (s: TableState, name: string) => area(s, name).slots.map((x) => s.zones[x]?.name ?? x);

function board(n = 4) {
  const { eng } = setup([SAM]);
  let s = eng.state;
  const main = area(s, 'Main');
  // a fresh Main holding only P1..Pn
  s = { ...s, areas: s.areas.map((a) => (a.id === main.id ? { ...a, slots: [] } : a)) };
  for (let i = 1; i <= n; i++) s = run(s, { type: 'zoneAdd', name: `P${i}`, layout: 'spread', area: main.id }, ALEX.playerId).state;
  return { eng, s, main: main.id };
}
const ids = (s: TableState, ...ns: string[]) => ns.map((n) => zoneByName(s, n).id);

describe('zonesMove', () => {
  it('steps a group earlier and later in its order', () => {
    const b = board(4);
    const main = b.main;
    let s = b.s;
    s = run(s, { type: 'zonesMove', area: main, slots: ids(s, 'P2', 'P3'), to: { step: -1 } }, ALEX.playerId).state;
    expect(names(s, 'Main')).toEqual(['P2', 'P3', 'P1', 'P4']);
    s = run(s, { type: 'zonesMove', area: main, slots: ids(s, 'P3', 'P2'), to: { step: 1 } }, ALEX.playerId).state;
    expect(names(s, 'Main')).toEqual(['P1', 'P2', 'P3', 'P4']);
    expect(s.log.at(-1)!.text).toBe('Alex moved 2 zones in Main');
  });

  it('gathers scattered picks at the first (earlier) or the last (later)', () => {
    const { s, main } = board(4);
    const later = run(s, { type: 'zonesMove', area: main, slots: ids(s, 'P1', 'P3'), to: { step: 1 } }, ALEX.playerId).state;
    expect(names(later, 'Main')).toEqual(['P2', 'P1', 'P3', 'P4']);
    const earlier = run(s, { type: 'zonesMove', area: main, slots: ids(s, 'P2', 'P4'), to: { step: -1 } }, ALEX.playerId).state;
    expect(names(earlier, 'Main')).toEqual(['P1', 'P2', 'P4', 'P3']);
  });

  it('stays put at the edges', () => {
    const { s, main } = board(3);
    const a = run(s, { type: 'zonesMove', area: main, slots: ids(s, 'P1', 'P2'), to: { step: -1 } }, ALEX.playerId).state;
    expect(names(a, 'Main')).toEqual(['P1', 'P2', 'P3']);
    expect(a.log.length).toBe(s.log.length);
    const b = run(s, { type: 'zonesMove', area: main, slots: ids(s, 'P3'), to: { step: 1 } }, ALEX.playerId).state;
    expect(names(b, 'Main')).toEqual(['P1', 'P2', 'P3']);
  });

  it('moves to the start, the end, or before a zone', () => {
    const { s, main } = board(7);
    const sel = ids(s, 'P5', 'P6', 'P7');
    const before = run(s, { type: 'zonesMove', area: main, slots: sel, to: { index: 0 } }, ALEX.playerId).state;
    expect(names(before, 'Main')).toEqual(['P5', 'P6', 'P7', 'P1', 'P2', 'P3', 'P4']);
    const mid = run(s, { type: 'zonesMove', area: main, slots: sel, to: { index: 2 } }, ALEX.playerId).state;
    expect(names(mid, 'Main')).toEqual(['P1', 'P2', 'P5', 'P6', 'P7', 'P3', 'P4']);
    const end = run(s, { type: 'zonesMove', area: main, slots: ids(s, 'P1', 'P3'), to: { index: 99 } }, ALEX.playerId).state;
    expect(names(end, 'Main')).toEqual(['P2', 'P4', 'P5', 'P6', 'P7', 'P1', 'P3']);
  });

  it('moves to the end of another area in order, skipping zones it already shows', () => {
    const b = board(4);
    const main = b.main;
    let s = b.s;
    s = run(s, { type: 'areaAdd', name: 'Tableau' }, ALEX.playerId).state;
    const tab = area(s, 'Tableau').id;
    s = run(s, { type: 'areaEdit', area: tab, on: true }, ALEX.playerId).state;
    s = run(s, { type: 'zoneAdd', name: 'T1', layout: 'spread', area: tab }, ALEX.playerId).state;
    s = run(s, { type: 'slotAdd', area: tab, zone: zoneByName(s, 'P3').id }, ALEX.playerId).state;
    s = run(s, { type: 'zonesMove', area: main, slots: ids(s, 'P1', 'P2', 'P3'), to: { area: tab } }, ALEX.playerId).state;
    expect(names(s, 'Main')).toEqual(['P4']);
    expect(names(s, 'Tableau')).toEqual(['T1', 'P3', 'P1', 'P2']);
    expect(s.log.at(-1)!.text).toBe('Alex moved 3 zones to Tableau');
  });

  it('is refused while another player edits the destination', () => {
    const b = board(2);
    const main = b.main;
    let s = b.s;
    s = run(s, { type: 'areaAdd', name: 'Tableau' }, SAM.playerId).state;
    const tab = area(s, 'Tableau').id;
    s = run(s, { type: 'areaEdit', area: tab, on: true }, SAM.playerId).state;
    expect(() => run(s, { type: 'zonesMove', area: main, slots: ids(s, 'P1'), to: { area: tab } }, ALEX.playerId)).toThrow(
      /Sam is editing Tableau/,
    );
    expect(() => run(s, { type: 'zonesMove', area: tab, slots: ids(s, 'P1'), to: { index: 0 } }, ALEX.playerId)).toThrow(
      /Sam is editing Tableau/,
    );
  });

  it('is one Undo step', () => {
    const { eng, s, main } = board(4);
    eng.state = s;
    eng.dispatch({ type: 'zonesMove', area: main, slots: ids(s, 'P1', 'P2', 'P3'), to: { index: 1 } }, ALEX.playerId, ctx());
    expect(names(eng.state, 'Main')).toEqual(['P4', 'P1', 'P2', 'P3']);
    eng.dispatch({ type: 'undo' }, ALEX.playerId, ctx());
    expect(names(eng.state, 'Main')).toEqual(['P1', 'P2', 'P3', 'P4']);
  });
});
