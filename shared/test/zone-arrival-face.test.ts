import { describe, it, expect } from 'vitest';
import { ActionError, expandSetup, recordSetup, type TableState } from '@vct/shared';
import { ALEX, setup, run, hand, zoneByName, standardDeck } from './helpers.js';

const top = (s: TableState, zid: string, n = 1) => s.zones[zid].cards.slice(0, n);
const add = (s: TableState, name: string, layout: 'pile' | 'spread' | 'column', face?: 'up' | 'down') =>
  run(s, { type: 'zoneAdd', name, layout, ...(face ? { face } : {}) }, ALEX.playerId).state;

describe('zone-arrival-face: Face on arrival', () => {
  it('a Face down zone turns every arriving card down, whatever the move asks for (a hand card played up too)', () => {
    const { eng, deckZone } = setup();
    let s = add(eng.state, 'Crib', 'pile', 'down');
    s = run(s, { type: 'draw', zone: deckZone, count: 1, from: 'top' }, ALEX.playerId).state;
    const [h] = hand(s, ALEX.playerId).cards;
    const crib = zoneByName(s, 'Crib').id;
    s = run(s, { type: 'move', cards: [h], to: crib, face: 'up' }, ALEX.playerId).state;
    expect(s.cards[h].faceUp).toBe(false);
  });
  it('a Face up zone turns face-down cards up, a multi-card move with per-card faces too', () => {
    const { eng, deckZone } = setup();
    let s = add(eng.state, 'Waste', 'spread', 'up');
    const ids = top(s, deckZone, 2);
    const waste = zoneByName(s, 'Waste').id;
    s = run(s, { type: 'move', cards: ids, to: waste, faces: { [ids[0]]: 'down' } }, ALEX.playerId).state;
    expect(ids.map((i) => s.cards[i].faceUp)).toEqual([true, true]);
  });
  it('Default keeps the move face (or the card face); moves within a zone follow it; Flip still works', () => {
    const { eng, deckZone } = setup();
    let s = add(eng.state, 'Col', 'column');
    const col = zoneByName(s, 'Col').id;
    const [a, b] = top(s, deckZone, 2);
    s = run(s, { type: 'move', cards: [a], to: col }, ALEX.playerId).state;
    expect(s.cards[a].faceUp).toBe(false);
    s = run(s, { type: 'move', cards: [b], to: col, face: 'up' }, ALEX.playerId).state;
    expect(s.cards[b].faceUp).toBe(true);
    s = run(s, { type: 'zoneUpdate', zone: col, face: 'down' }, ALEX.playerId).state;
    s = run(s, { type: 'move', cards: [b], to: col, index: 0 }, ALEX.playerId).state;
    expect(s.cards[b].faceUp).toBe(false);
    s = run(s, { type: 'flip', cards: [b] }, ALEX.playerId).state;
    expect(s.cards[b].faceUp).toBe(true);
    s = run(s, { type: 'zoneUpdate', zone: col, face: null }, ALEX.playerId).state;
    expect(s.zones[col].face).toBeUndefined();
  });
  it('hands have no Face on arrival', () => {
    const { eng } = setup();
    expect(() => run(eng.state, { type: 'zoneUpdate', zone: hand(eng.state, ALEX.playerId).id, face: 'up' }, ALEX.playerId)).toThrow(ActionError);
  });
  it('is saved with setups; applying keeps the recorded dealt faces', () => {
    const { eng, deckZone } = setup();
    let s = add(eng.state, 'Crib', 'pile', 'down');
    const crib = zoneByName(s, 'Crib').id;
    // one face-up card in the face-down zone (turned over after it arrived)
    const [c] = top(s, deckZone);
    s = run(s, { type: 'move', cards: [c], to: crib }, ALEX.playerId).state;
    s = run(s, { type: 'flip', cards: [c] }, ALEX.playerId).state;
    const content = recordSetup(s, { name: 'Faces' });
    const z = content.zones.find((x) => x.name === 'Crib')!;
    expect(z).toMatchObject({ face: 'down', up: 1, down: 0 });
    const seated = s.seats.filter((x) => x.playerId);
    const r = expandSetup(content, { seats: seated.map((x) => ({ name: x.name })), deckSizes: Object.fromEntries(content.slots.map((sl) => [sl.id, 52])) });
    if (!r.ok) throw new Error(r.message);
    s = run(s, { type: 'applySetup', setup: { id: 'x', versionId: 'v', name: 'Faces' }, decks: content.slots.map((sl) => ({ slot: sl.id, deck: { ...standardDeck('tdS'), homeZoneId: '' } })), plan: r.plan }, ALEX.playerId).state;
    const nz = zoneByName(s, 'Crib');
    expect(nz.face).toBe('down');
    expect(nz.cards.map((id) => s.cards[id].faceUp)).toEqual([true]);
  });
});
