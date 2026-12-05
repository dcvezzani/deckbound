import { describe, expect, it } from 'vitest';
import { canSee, expandSetup, handZoneId, migrateState, recordSetup, slotOf, type TableState } from '@vct/shared';
import { ALEX, SAM, KIM, hand, run, setup, zoneByName } from './helpers.js';

const top = (s: TableState, zid: string, n = 1) => s.zones[zid].cards.slice(0, n);
const area = (s: TableState, name: string) => s.areas.find((a) => a.name === name)!;

describe('areas', () => {
  it('a new table has one area, Main, holding its board zones; a loaded deck joins it', () => {
    const { eng, deckZone } = setup();
    const s = eng.state;
    expect(s.areas.map((a) => a.name)).toEqual(['Main']);
    const names = s.areas[0].slots.map((id) => s.zones[id].name);
    expect(names).toEqual(expect.arrayContaining(['Discard', 'Table', 'Standard']));
    expect(s.areas[0].slots).toContain(deckZone);
  });

  it('anyone can add an area and edit it; only one person edits an area at a time', () => {
    const { eng } = setup([SAM, KIM]);
    let s = run(eng.state, { type: 'areaAdd', name: 'Characters' }, SAM.playerId).state;
    const chars = area(s, 'Characters');
    expect(() =>
      run(s, { type: 'zoneAdd', name: 'Heroes', layout: 'spread', area: chars.id }, SAM.playerId),
    ).toThrow(/Tap Edit/);
    s = run(s, { type: 'areaEdit', area: chars.id, on: true }, SAM.playerId).state;
    expect(s.areaLocks[chars.id]).toBe(SAM.playerId);
    expect(() => run(s, { type: 'areaEdit', area: chars.id, on: true }, KIM.playerId)).toThrow(
      /Sam is editing Characters/,
    );
    s = run(s, { type: 'zoneAdd', name: 'Heroes', layout: 'spread', area: chars.id }, SAM.playerId).state;
    const heroes = zoneByName(s, 'Heroes');
    expect(area(s, 'Characters').slots).toEqual([heroes.id]);
    expect(area(s, 'Main').slots).not.toContain(heroes.id);
    expect(() => run(s, { type: 'zoneUpdate', zone: heroes.id, name: 'X' }, KIM.playerId)).toThrow(
      /Sam is editing Characters/,
    );
    // every edit is announced in the log
    expect(s.log.map((l) => l.text)).toEqual(
      expect.arrayContaining([
        'Sam added the area Characters',
        'Sam is editing Characters',
        'Sam added Heroes to Characters',
      ]),
    );
    s = run(s, { type: 'areaEdit', area: chars.id, on: false }, SAM.playerId).state;
    expect(s.areaLocks[chars.id]).toBeUndefined();
    s = run(s, { type: 'areaEdit', area: chars.id, on: true }, KIM.playerId).state;
    expect(s.areaLocks[chars.id]).toBe(KIM.playerId);
  });

  it('a lock is released when its holder leaves', () => {
    const { eng } = setup([SAM]);
    let s = run(eng.state, { type: 'areaEdit', area: eng.state.areas[0].id, on: false }, ALEX.playerId).state;
    s = run(s, { type: 'areaEdit', area: s.areas[0].id, on: true }, SAM.playerId).state;
    s = run(s, { type: 'seatLeave', playerId: SAM.playerId, reason: 'left' }, null).state;
    expect(s.areaLocks).toEqual({});
  });

  it('zones reorder within an area; a zone can be shown in several areas; removing a zone removes it everywhere', () => {
    const { eng } = setup();
    const main = eng.state.areas[0].id;
    let s = run(eng.state, { type: 'areaAdd', name: 'Scores' }, ALEX.playerId).state;
    const scores = area(s, 'Scores').id;
    s = run(s, { type: 'areaEdit', area: scores, on: true }, ALEX.playerId).state;
    s = run(s, { type: 'zoneAdd', name: 'Points', layout: 'counters', area: main }, ALEX.playerId).state;
    const pts = zoneByName(s, 'Points');
    s = run(s, { type: 'slotAdd', area: scores, zone: pts.id }, ALEX.playerId).state;
    expect(area(s, 'Scores').slots).toEqual([pts.id]);
    expect(area(s, 'Main').slots).toContain(pts.id);
    s = run(s, { type: 'zoneMove', zone: pts.id, area: main, index: 0 }, ALEX.playerId).state;
    expect(area(s, 'Main').slots[0]).toBe(pts.id);
    // removing it from one area is fine while another still shows it; not from its last area
    s = run(s, { type: 'slotRemove', area: scores, zone: pts.id }, ALEX.playerId).state;
    expect(() => run(s, { type: 'slotRemove', area: main, zone: pts.id }, ALEX.playerId)).toThrow(
      /remove the zone instead/,
    );
    s = run(s, { type: 'slotAdd', area: scores, zone: pts.id }, ALEX.playerId).state;
    s = run(s, { type: 'zoneRemove', zone: pts.id }, ALEX.playerId).state;
    expect(s.areas.flatMap((a) => a.slots)).not.toContain(pts.id);
  });

  it('removing an area keeps its zones by moving those found nowhere else to the first area', () => {
    const { eng } = setup();
    let s = run(eng.state, { type: 'areaAdd', name: 'Bank' }, ALEX.playerId).state;
    const bank = area(s, 'Bank').id;
    s = run(s, { type: 'areaEdit', area: bank, on: true }, ALEX.playerId).state;
    s = run(
      s,
      { type: 'zoneAdd', name: 'Vault', layout: 'column', area: bank, perPlayer: true },
      ALEX.playerId,
    ).state;
    const vault = zoneByName(s, 'Vault');
    expect(area(s, 'Bank').slots).toEqual([slotOf(vault)]);
    s = run(s, { type: 'areaRemove', area: bank }, ALEX.playerId).state;
    expect(s.areas.map((a) => a.name)).toEqual(['Main']);
    expect(s.areas[0].slots).toContain(slotOf(vault));
    expect(() => run(s, { type: 'areaRemove', area: s.areas[0].id }, ALEX.playerId)).toThrow(
      /at least one area/,
    );
  });

  it('cards cannot go in a counter zone; counters can be placed in one', () => {
    const { eng, deckZone } = setup();
    let s = run(eng.state, { type: 'zoneAdd', name: 'Scores', layout: 'counters' }, ALEX.playerId).state;
    const sc = zoneByName(s, 'Scores');
    expect(() => run(s, { type: 'move', cards: top(s, deckZone), to: sc.id }, ALEX.playerId)).toThrow(
      /counter zone/,
    );
    s = run(s, { type: 'counterAdd', label: 'Round', value: 1, zone: sc.id }, SAM.playerId).state;
    expect(s.counters[0]).toMatchObject({ label: 'Round', value: 1, zone: sc.id });
    expect(() => run(s, { type: 'counterAdd', label: 'X', value: 0, zone: deckZone }, SAM.playerId)).toThrow(
      /not a counter zone/,
    );
    s = run(s, { type: 'zoneRemove', zone: sc.id }, ALEX.playerId).state;
    expect(s.counters).toEqual([]);
  });

  it('old tables get one Main area with their board zones', () => {
    const { eng } = setup();
    const old = structuredClone(eng.state) as Partial<TableState>;
    delete old.areas;
    delete old.areaLocks;
    delete old.views;
    const s = migrateState(old as TableState);
    expect(s.areas).toHaveLength(1);
    expect(s.areas[0].name).toBe('Main');
    expect(s.areas[0].slots.length).toBeGreaterThan(0);
    expect(s.views).toEqual([]);
  });
});

describe('Show: viewing hidden cards without asking', () => {
  it("a player sees another player's hand while viewing; everyone is told; it ends on unview", () => {
    const { eng, deckZone } = setup([SAM, KIM]);
    let s = run(
      eng.state,
      {
        type: 'deal',
        zone: deckZone,
        count: 3,
        seats: eng.state.seats.filter((x) => x.playerId).map((x) => x.id),
      },
      ALEX.playerId,
    ).state;
    const samHand = hand(s, SAM.playerId);
    const card = s.cards[samHand.cards[0]];
    expect(canSee(s, ALEX.playerId, card, samHand)).toBe(false);
    s = run(s, { type: 'view', zone: samHand.id }, ALEX.playerId).state;
    expect(s.views).toEqual([expect.objectContaining({ player: ALEX.playerId, zone: samHand.id })]);
    expect(canSee(s, ALEX.playerId, s.cards[samHand.cards[0]], s.zones[samHand.id])).toBe(true);
    expect(canSee(s, KIM.playerId, s.cards[samHand.cards[0]], s.zones[samHand.id])).toBe(false);
    expect(s.log.at(-1)!.text).toBe("Alex is viewing Sam's hand");
    // a card arriving while viewing is visible too
    s = run(s, { type: 'draw', zone: deckZone, count: 1, from: 'top', to: samHand.id }, ALEX.playerId).state;
    const arrived = s.zones[samHand.id].cards.find((c) => !samHand.cards.includes(c))!;
    expect(canSee(s, ALEX.playerId, s.cards[arrived], s.zones[samHand.id])).toBe(true);
    s = run(s, { type: 'unview' }, ALEX.playerId).state;
    expect(s.views).toEqual([]);
    expect(canSee(s, ALEX.playerId, s.cards[samHand.cards[0]], s.zones[samHand.id])).toBe(false);
    expect(s.log.at(-1)!.text).toBe("Alex stopped viewing Sam's hand");
  });

  it("face-down cards in a zone can be viewed the same way; not one's own hand", () => {
    const { eng, deckZone } = setup([SAM]);
    let s = eng.state;
    const c0 = s.zones[deckZone].cards[0];
    expect(canSee(s, SAM.playerId, s.cards[c0], s.zones[deckZone])).toBe(false);
    s = run(s, { type: 'view', zone: deckZone }, SAM.playerId).state;
    expect(canSee(s, SAM.playerId, s.cards[c0], s.zones[deckZone])).toBe(true);
    expect(canSee(s, ALEX.playerId, s.cards[c0], s.zones[deckZone])).toBe(false);
    const own = s.zones[handZoneId(s.seats.find((x) => x.playerId === SAM.playerId)!.id)];
    expect(() => run(s, { type: 'view', zone: own.id }, SAM.playerId)).toThrow(/your own hand/);
  });

  it('views end when the viewer or the hand owner leaves', () => {
    const { eng } = setup([SAM, KIM]);
    let s = run(eng.state, { type: 'view', zone: hand(eng.state, SAM.playerId).id }, KIM.playerId).state;
    s = run(s, { type: 'view', zone: hand(s, KIM.playerId).id }, ALEX.playerId).state;
    s = run(s, { type: 'seatLeave', playerId: SAM.playerId, reason: 'left' }, null).state;
    expect(s.views.map((v) => v.player)).toEqual([ALEX.playerId]);
    s = run(s, { type: 'seatLeave', playerId: ALEX.playerId, reason: 'left' }, null).state;
    expect(s.views).toEqual([]);
  });
});

describe('per-player zones in areas: viewed copy, every copy, one seat', () => {
  const table = () => {
    const { eng } = setup([SAM, KIM]);
    let s = run(eng.state, { type: 'areaAdd', name: 'Banks' }, ALEX.playerId).state;
    const banks = s.areas.find((a) => a.name === 'Banks')!.id;
    s = run(s, { type: 'areaEdit', area: banks, on: true }, ALEX.playerId).state;
    return { s, banks, main: s.areas[0].id };
  };
  it('zoneAdd and slotAdd place the viewed copy, every copy, or one seat copy', () => {
    const t = table();
    let s = t.s;
    const { banks, main } = t;
    s = run(
      s,
      { type: 'zoneAdd', name: 'Bank', layout: 'column', perPlayer: true, area: banks, copies: 'all' },
      ALEX.playerId,
    ).state;
    const bank = zoneByName(s, 'Bank');
    expect(s.areas.find((a) => a.id === banks)!.slots).toEqual([`${bank.group}:*`]);
    s = run(s, { type: 'slotAdd', area: main, zone: bank.id }, ALEX.playerId).state;
    const samSeat = s.seats.find((x) => x.playerId === SAM.playerId)!.id;
    s = run(s, { type: 'slotAdd', area: main, zone: bank.id, copies: samSeat }, ALEX.playerId).state;
    expect(s.areas[0].slots).toEqual(expect.arrayContaining([bank.group, `${bank.group}:${samSeat}`]));
    expect(s.log.at(-1)!.text).toBe("Alex added Sam's Bank to Main");
    expect(() => run(s, { type: 'slotAdd', area: main, zone: bank.id }, ALEX.playerId)).toThrow(
      /already in Main/,
    );
    // moving and removing address the exact slot
    s = run(
      s,
      { type: 'zoneMove', zone: bank.id, area: main, index: 0, slot: `${bank.group}:${samSeat}` },
      ALEX.playerId,
    ).state;
    expect(s.areas[0].slots[0]).toBe(`${bank.group}:${samSeat}`);
    s = run(s, { type: 'slotRemove', area: main, zone: bank.id, slot: bank.group! }, ALEX.playerId).state;
    expect(s.areas[0].slots).toContain(`${bank.group}:${samSeat}`);
    expect(s.areas[0].slots).not.toContain(bank.group);
  });
  it("a seat's pinned copy goes when the seat does; removing the zone removes every form", () => {
    const t = table();
    let s = t.s;
    const { banks, main } = t;
    s = run(
      s,
      { type: 'zoneAdd', name: 'Bank', layout: 'column', perPlayer: true, area: banks, copies: 'all' },
      ALEX.playerId,
    ).state;
    const bank = zoneByName(s, 'Bank');
    const kimSeat = s.seats.find((x) => x.playerId === KIM.playerId)!.id;
    s = run(s, { type: 'slotAdd', area: main, zone: bank.id, copies: kimSeat }, ALEX.playerId).state;
    s = run(s, { type: 'seatLeave', playerId: KIM.playerId, reason: 'left' }, null).state;
    expect(s.areas[0].slots).not.toContain(`${bank.group}:${kimSeat}`);
    expect(s.areas.find((a) => a.id === banks)!.slots).toEqual([`${bank.group}:*`]);
    s = run(s, { type: 'zoneRemove', zone: bank.id }, ALEX.playerId).state;
    expect(s.areas.flatMap((a) => a.slots).some((sl) => sl.startsWith(bank.group!))).toBe(false);
  });
});

describe('compact zones', () => {
  it('zoneAdd and zoneUpdate set and clear compact on every copy of a per-player zone', () => {
    const { eng } = setup([SAM]);
    let s = run(
      eng.state,
      { type: 'zoneAdd', name: 'P1', layout: 'column', perPlayer: true, compact: true },
      ALEX.playerId,
    ).state;
    const copies = Object.values(s.zones).filter((z) => z.name === 'P1');
    expect(copies).toHaveLength(2);
    expect(copies.every((z) => z.compact)).toBe(true);
    s = run(s, { type: 'zoneUpdate', zone: copies[0].id, compact: false }, ALEX.playerId).state;
    expect(
      Object.values(s.zones)
        .filter((z) => z.name === 'P1')
        .some((z) => z.compact),
    ).toBe(false);
  });
});

describe('overlapping-columns: the overlap setting', () => {
  it('zoneAdd and zoneUpdate set and clear overlap on every copy; a recorded setup keeps it and expands it back', () => {
    const { eng } = setup([SAM]);
    let s = run(
      eng.state,
      { type: 'zoneAdd', name: 'P1', layout: 'column', perPlayer: true, overlap: true },
      ALEX.playerId,
    ).state;
    const copies = () => Object.values(s.zones).filter((z) => z.name === 'P1');
    expect(copies().every((z) => z.overlap)).toBe(true);
    const c = recordSetup(s, { name: 'Overlap' });
    expect(c.zones.find((z) => z.name === 'P1')).toMatchObject({ overlap: true });
    const plan = expandSetup(c, { seats: [{ name: 'Alex' }, { name: 'Sam' }], deckSizes: { s1: 52 } });
    if (!plan.ok) throw new Error(plan.message);
    expect(plan.plan.zones.find((z) => z.key === c.zones.find((x) => x.name === "P1")!.key)).toMatchObject({ overlap: true });
    s = run(s, { type: 'zoneUpdate', zone: copies()[0].id, overlap: false }, ALEX.playerId).state;
    expect(copies().some((z) => z.overlap)).toBe(false);
  });
});
