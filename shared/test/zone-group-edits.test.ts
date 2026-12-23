import { describe, it, expect } from 'vitest';
import { ActionError, type AnyAction } from '@vct/shared';
import { ALEX, SAM, setup, ctx, zoneByName } from './helpers.js';

function table() {
  const { eng, deckZone } = setup([SAM]);
  const area = eng.state.areas[0].id;
  const go = (a: AnyAction, now = 1000) => eng.dispatch(a, ALEX.playerId, ctx({ now }));
  const add = (name: string, layout: 'pile' | 'spread' | 'column' | 'free' | 'text', extra: object = {}) => {
    go({ type: 'zoneAdd', name, layout, ...extra } as AnyAction);
    return zoneByName(eng.state, name).id;
  };
  const slots = () => eng.state.areas[0].slots;
  const names = () =>
    slots().map((sl) => Object.values(eng.state.zones).find((z) => z.id === sl || z.group === sl)?.name);
  const lastLog = () => eng.state.log.at(-1)!.text;
  return { eng, deckZone, area, go, add, slots, names, lastLog };
}
function expectFail(f: () => unknown, code: string, text?: RegExp) {
  try {
    f();
  } catch (e) {
    expect(e).toBeInstanceOf(ActionError);
    expect((e as ActionError).code).toBe(code);
    if (text) expect((e as ActionError).message).toMatch(text);
    return;
  }
  throw new Error(`expected ${code}`);
}

describe('zone-group-edits: Duplicate', () => {
  it('makes an empty copy right after the original with its settings and the next free number', () => {
    const { eng, deckZone, area, go, add, names, lastLog } = table();
    const t1 = add('T1', 'column', { overlap: true, width: 'half' });
    const after = add('After', 'spread');
    go({ type: 'move', cards: eng.state.zones[deckZone].cards.slice(0, 3), to: t1 });
    go({ type: 'zonesDuplicate', area, slots: [t1] });
    const copy = zoneByName(eng.state, 'T1 2');
    expect(copy.cards).toEqual([]);
    expect(copy).toMatchObject({ layout: 'column', overlap: true, width: 'half' });
    const n = names();
    expect(n.indexOf('T1 2')).toBe(n.indexOf('T1') + 1);
    expect(n.indexOf('After')).toBe(n.indexOf('T1 2') + 1);
    expect(eng.state.zoneOrder.indexOf(copy.id)).toBe(eng.state.zoneOrder.indexOf(t1) + 1);
    expect(lastLog()).toBe('Alex duplicated T1');
    expect(after).toBeTruthy();
  });

  it('numbers on from the whole table and copies a free zone height, lock and positions', () => {
    const { eng, area, go, add, lastLog } = table();
    const p = add('Pyramid', 'free', {
      h: 3,
      lockH: true,
      slots: [{ x: 0.5, y: 0 }],
      slotSnap: false,
      snap: 'grid',
    });
    add('Pyramid 2', 'free');
    go({ type: 'zonesDuplicate', area, slots: [p] });
    expect(zoneByName(eng.state, 'Pyramid 3')).toMatchObject({
      layout: 'free',
      h: 3,
      lockH: true,
      slots: [{ x: 0.5, y: 0 }],
      slotSnap: false,
      snap: 'grid',
    });
    const two = zoneByName(eng.state, 'Pyramid 2').id;
    go({ type: 'zonesDuplicate', area, slots: [p, two] });
    expect(zoneByName(eng.state, 'Pyramid 4')).toBeTruthy();
    expect(zoneByName(eng.state, 'Pyramid 5')).toBeTruthy();
    expect(lastLog()).toBe('Alex duplicated 2 zones');
  });

  it('a per-player zone stays per-player, and Undo takes the copy back', () => {
    const { eng, area, go, add, slots } = table();
    add('Tricks', 'spread', { perPlayer: true });
    const g = zoneByName(eng.state, 'Tricks').group!;
    const before = slots().length;
    go({ type: 'zonesDuplicate', area, slots: [g] }, 2000);
    const copies = Object.values(eng.state.zones).filter((z) => z.name === 'Tricks 2');
    expect(copies).toHaveLength(2);
    expect(copies.every((z) => z.kind === 'player')).toBe(true);
    expect(slots().length).toBe(before + 1);
    go({ type: 'undo' }, 2500);
    expect(Object.values(eng.state.zones).some((z) => z.name === 'Tricks 2')).toBe(false);
  });
});

describe('zone-group-edits: Edit together', () => {
  it('changes only the settings sent, logged as one edit', () => {
    const { eng, area, go, add, lastLog } = table();
    const ids = [
      add('F1', 'pile', { width: 'fit', color: '#111111' }),
      add('F2', 'pile', { width: 'half', color: '#222222' }),
    ];
    go({ type: 'zonesEdit', area, slots: ids, set: { width: 'half', compact: true } });
    expect(ids.map((i) => eng.state.zones[i].width)).toEqual(['half', 'half']);
    expect(ids.map((i) => eng.state.zones[i].compact)).toEqual([true, true]);
    expect(ids.map((i) => eng.state.zones[i].color)).toEqual(['#111111', '#222222']);
    expect(lastLog()).toBe('Alex edited 2 zones');
  });

  it('Name as numbers them in board order', () => {
    const { eng, area, go, add, slots } = table();
    const ids = [add('B', 'column'), add('A', 'column'), add('C', 'column')];
    go({ type: 'zonesEdit', area, slots: [ids[2], ids[0], ids[1]], set: {}, nameAs: 'Tableau' });
    const order = slots().filter((x) => ids.includes(x));
    expect(order.map((i) => eng.state.zones[i].name)).toEqual(['Tableau 1', 'Tableau 2', 'Tableau 3']);
  });

  it('kind changes all zones; free settings go with it; empty-only kinds refuse and change nothing', () => {
    const { eng, deckZone, area, go, add } = table();
    const f = add('Board', 'free', { h: 2, lockH: true });
    const r = add('Row', 'spread');
    go({
      type: 'move',
      cards: eng.state.zones[deckZone].cards.slice(0, 1),
      to: f,
      positions: { [eng.state.zones[deckZone].cards[0]]: { x: 0.3, y: 0.4 } },
    });
    expectFail(
      () => go({ type: 'zonesEdit', area, slots: [f, r], set: {}, kind: 'text' }),
      'ZONE_NOT_EMPTY',
      /Board/,
    );
    expect(eng.state.zones[r].layout).toBe('spread');
    go({ type: 'zonesEdit', area, slots: [f, r], set: {}, kind: 'column' });
    expect([eng.state.zones[f].layout, eng.state.zones[r].layout]).toEqual(['column', 'column']);
    expect(eng.state.zones[f].pos).toEqual({});
    expect(eng.state.zones[f].h).toBeUndefined();
    expect(eng.state.zones[f].lockH).toBeUndefined();
  });

  it('locking height keeps each zone at its shown height; can be undone', () => {
    const { eng, area, go, add } = table();
    const ids = [add('X', 'free'), add('Y', 'free', { h: 2 })];
    go({ type: 'zonesEdit', area, slots: ids, set: { lockH: true }, heights: { [ids[0]]: 1.5 } }, 3000);
    expect(ids.map((i) => [eng.state.zones[i].h, eng.state.zones[i].lockH])).toEqual([
      [1.5, true],
      [2, true],
    ]);
    go({ type: 'undo' }, 3500);
    expect(ids.map((i) => eng.state.zones[i].lockH)).toEqual([undefined, undefined]);
  });
});

describe('zone-group-edits: Remove empty zones', () => {
  it('removes empty zones, keeping deck homes, text zones and zones with cards; one Undo brings them back', () => {
    const { eng, deckZone, area, go, add, lastLog } = table();
    const p1 = add('P1', 'spread');
    const [p2, p3] = [add('P2', 'spread'), add('P3', 'free')];
    const notes = add('Notes', 'text');
    go({ type: 'move', cards: eng.state.zones[deckZone].cards.slice(0, 2), to: p1 });
    const home = zoneByName(eng.state, 'Discard').id; // empty, not a deck home
    go({ type: 'move', cards: [...eng.state.zones[deckZone].cards], to: home }, 4000);
    go({ type: 'zonesRemoveEmpty', area, zones: [deckZone, notes, p1, p2, p3] }, 5000);
    expect(eng.state.zones[deckZone]).toBeTruthy();
    expect(eng.state.zones[notes]).toBeTruthy();
    expect(eng.state.zones[p1]).toBeTruthy();
    expect(eng.state.zones[p2]).toBeUndefined();
    expect(eng.state.zones[p3]).toBeUndefined();
    expect(eng.state.areas[0].slots).not.toContain(p2);
    expect(lastLog()).toBe('Alex removed 2 empty zones from Main');
    go({ type: 'undo' }, 5500);
    expect(eng.state.zones[p2]).toBeTruthy();
    expect(eng.state.areas[0].slots).toContain(p3);
  });

  it('needs the area lock', () => {
    const { eng, area, add } = table();
    const p = add('P', 'spread');
    expectFail(
      () => eng.dispatch({ type: 'zonesRemoveEmpty', area, zones: [p] }, SAM.playerId, ctx()),
      'AREA_LOCKED',
    );
  });
});
