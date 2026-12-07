import { describe, expect, it } from 'vitest';
import type { TableState } from '@vct/shared';
import { ALEX, SAM, run, setup, zoneByName } from './helpers.js';

// per-area-zone-views: each area chooses whether a per-player zone shows by player or as zones
const area = (s: TableState, name: string) => s.areas.find((a) => a.name === name)!;

function table() {
  const { eng } = setup([SAM]);
  let s = eng.state;
  const main = area(s, 'Main').id;
  s = run(s, { type: 'zoneAdd', name: 'P1', layout: 'column', perPlayer: true, area: main, as: 'zones' }, ALEX.playerId).state;
  s = run(s, { type: 'zoneAdd', name: 'P2', layout: 'column', perPlayer: true, area: main }, ALEX.playerId).state;
  s = run(s, { type: 'areaAdd', name: 'Public' }, ALEX.playerId).state;
  const pub = area(s, 'Public').id;
  s = run(s, { type: 'areaEdit', area: pub, on: true }, ALEX.playerId).state;
  const g = (n: string) => zoneByName(s, n).group!;
  return { s, main, pub, g };
}

describe('Show as', () => {
  it('a per-player zone can be added as zones; others show by player', () => {
    const { s, g } = table();
    expect(area(s, 'Main').asZones).toEqual([g('P1')]);
  });

  it('is set and cleared per area, and only for per-player slots of that area', () => {
    const t = table();
    const { main, pub, g } = t;
    let s = t.s;
    s = run(s, { type: 'slotAdd', area: pub, zone: zoneByName(s, 'P2').id, copies: 'all' }, ALEX.playerId).state;
    s = run(s, { type: 'slotShow', area: main, slot: g('P2'), as: 'zones' }, ALEX.playerId).state;
    expect(area(s, 'Main').asZones).toEqual([g('P1'), g('P2')]);
    expect(area(s, 'Public').asZones).toBeUndefined();
    expect(s.log.at(-1)!.text).toBe('Alex shows P2 as zones in Main');
    s = run(s, { type: 'slotShow', area: main, slot: g('P1'), as: 'players' }, ALEX.playerId).state;
    s = run(s, { type: 'slotShow', area: main, slot: g('P2'), as: 'players' }, ALEX.playerId).state;
    expect(area(s, 'Main').asZones).toBeUndefined();
    const discard = zoneByName(s, 'Discard').id;
    expect(() => run(s, { type: 'slotShow', area: main, slot: discard, as: 'zones' }, ALEX.playerId)).toThrow(/per-player/);
    expect(() => run(s, { type: 'slotShow', area: pub, slot: g('P1'), as: 'zones' }, ALEX.playerId)).toThrow(/not in Public/);
    expect(() => run(s, { type: 'slotShow', area: main, slot: g('P1'), as: 'zones' }, SAM.playerId)).toThrow(/Alex is editing Main/);
  });

  it('slotAdd can show a zone as zones', () => {
    const t = table();
    const { pub, g } = t;
    let s = t.s;
    s = run(s, { type: 'slotAdd', area: pub, zone: zoneByName(s, 'P2').id, copies: 'all', as: 'zones' }, ALEX.playerId).state;
    expect(area(s, 'Public').asZones).toEqual([`${g('P2')}:*`]);
  });

  it('is carried by a move to another area, where that area already showing the zone keeps its own choice', () => {
    const t = table();
    const { main, pub, g } = t;
    let s = t.s;
    s = run(s, { type: 'slotAdd', area: pub, zone: zoneByName(s, 'P2').id }, ALEX.playerId).state;
    s = run(s, { type: 'slotShow', area: main, slot: g('P2'), as: 'zones' }, ALEX.playerId).state;
    s = run(s, { type: 'zonesMove', area: main, slots: [g('P1'), g('P2')], to: { area: pub } }, ALEX.playerId).state;
    expect(area(s, 'Public').slots).toEqual([g('P2'), g('P1')]);
    expect(area(s, 'Public').asZones).toEqual([g('P1')]);
    expect(area(s, 'Main').asZones).toBeUndefined();
  });

  it('is cleaned when the slot leaves the area or the zone is removed', () => {
    const t = table();
    const { main, pub, g } = t;
    let s = t.s;
    s = run(s, { type: 'slotAdd', area: pub, zone: zoneByName(s, 'P1').id }, ALEX.playerId).state;
    s = run(s, { type: 'slotRemove', area: main, zone: zoneByName(s, 'P1').id }, ALEX.playerId).state;
    expect(area(s, 'Main').asZones).toBeUndefined();
    s = run(s, { type: 'slotShow', area: pub, slot: g('P1'), as: 'zones' }, ALEX.playerId).state;
    s = run(s, { type: 'zoneRemove', zone: zoneByName(s, 'P1').id }, ALEX.playerId).state;
    expect(area(s, 'Public').asZones).toBeUndefined();
  });

  it('a removed area hands its zones, and their choice, to the first area', () => {
    const t = table();
    const { main, pub, g } = t;
    let s = t.s;
    s = run(s, { type: 'zonesMove', area: main, slots: [g('P1')], to: { area: pub } }, ALEX.playerId).state;
    s = run(s, { type: 'areaRemove', area: pub }, ALEX.playerId).state;
    expect(area(s, 'Main').slots).toContain(g('P1'));
    expect(area(s, 'Main').asZones).toEqual([g('P1')]);
  });
});
