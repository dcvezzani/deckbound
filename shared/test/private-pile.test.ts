import { describe, expect, it } from 'vitest';
import { perPlayerZoneId, type TableDeck, type TableState } from '@vct/shared';
import { ALEX, SAM, ctx, setup } from './helpers';

/** A player's private deck of `n` made cards. */
const privateDeck = (owner: typeof ALEX, n: number): TableDeck => ({
  id: `tp_${owner.playerId}`,
  sourceDeckId: `pd_${owner.playerId}`,
  versionId: 'v1',
  name: `${owner.name}'s cards`,
  homeZoneId: '',
  private: true,
  ownerId: owner.playerId,
  ownerName: owner.name,
  defs: Array.from({ length: n }, (_, i) => ({ id: `c${i}`, name: `Card ${i}`, count: 1, metadata: {}, custom: { text: `Card ${i}`, textSize: 'half' as const, ink: 'black' as const } })),
});
const seatOf = (s: TableState, p: typeof ALEX) => s.seats.find((x) => x.playerId === p.playerId)!.id;
const pileOf = (s: TableState, p: typeof ALEX) => s.zones[perPlayerZoneId(s.settings.privateGroup!, seatOf(s, p))];

describe('private-cards-per-player-pile', () => {
  it('the first pull makes one per-player "Private cards" pile, shown by player in the Private area; each pull fills its owner\'s copy', () => {
    const { eng } = setup([SAM]);
    eng.dispatch({ type: 'pullPrivate', deck: privateDeck(SAM, 2) }, SAM.playerId, ctx());
    const s = eng.state;
    const g = s.settings.privateGroup!;
    expect(g).toBeTruthy();
    expect(s.settings.privatePull).toBeUndefined();
    expect(pileOf(s, SAM)).toMatchObject({ name: 'Private cards', layout: 'pile', kind: 'player' });
    expect(pileOf(s, SAM).cards).toHaveLength(2);
    expect(pileOf(s, ALEX).cards).toHaveLength(0);
    expect(s.decks[`tp_${SAM.playerId}`].homeZoneId).toBe(pileOf(s, SAM).id);
    const area = s.areas.find((a) => a.private)!;
    expect(area.name).toBe('Private');
    expect(area.slots).toEqual([`${g}:*`]);
    // a second pull uses the same zone
    eng.dispatch({ type: 'pullPrivate', deck: privateDeck(ALEX, 3) }, ALEX.playerId, ctx());
    expect(eng.state.settings.privateGroup).toBe(g);
    expect(pileOf(eng.state, ALEX).cards).toHaveLength(3);
    expect(eng.state.areas.filter((a) => a.private)).toHaveLength(1);
    expect(Object.values(eng.state.zones).filter((z) => z.name.endsWith("'s cards"))).toEqual([]);
  });

  it('removing keeps the empty pile and the area; new cards after the home was removed go to the owner\'s copy', () => {
    const { eng } = setup([SAM]);
    eng.dispatch({ type: 'pullPrivate', deck: privateDeck(SAM, 2) }, SAM.playerId, ctx());
    eng.dispatch({ type: 'unloadDeck', deck: `tp_${SAM.playerId}` }, SAM.playerId, ctx());
    expect(pileOf(eng.state, SAM).cards).toEqual([]);
    expect(eng.state.areas.some((a) => a.private)).toBe(true);
    eng.dispatch({ type: 'pullPrivate', deck: privateDeck(SAM, 2) }, SAM.playerId, ctx());
    expect(pileOf(eng.state, SAM).cards).toHaveLength(2);
  });

  it('an old table: named piles move into their owners\' copies, in order, and go', () => {
    const { eng } = setup([SAM]);
    eng.dispatch({ type: 'pullPrivate', deck: privateDeck(SAM, 3) }, SAM.playerId, ctx());
    // turn it back into a table from before: Sam's cards in a shared pile "Sam's cards" in the Private area
    const s = eng.state;
    const g = s.settings.privateGroup!;
    const order = pileOf(s, SAM).cards.slice();
    const old = { ...structuredClone(pileOf(s, SAM)), id: 'zold', name: "Sam's cards", kind: 'shared' as const, seatId: null, cards: order };
    delete (old as { group?: string }).group;
    for (const z of Object.values(s.zones)) if (z.group === g) delete s.zones[z.id];
    s.zones.zold = old;
    s.zoneOrder = s.zoneOrder.filter((id) => s.zones[id]).concat('zold');
    s.decks[`tp_${SAM.playerId}`].homeZoneId = 'zold';
    s.areas.find((a) => a.private)!.slots = ['zold'];
    delete s.settings.privateGroup;

    eng.dispatch({ type: 'pullPrivate', deck: privateDeck(ALEX, 1) }, ALEX.playerId, ctx());
    const t = eng.state;
    expect(t.zones.zold).toBeUndefined();
    expect(pileOf(t, SAM).cards).toEqual(order);
    expect(t.decks[`tp_${SAM.playerId}`].homeZoneId).toBe(pileOf(t, SAM).id);
    expect(pileOf(t, ALEX).cards).toHaveLength(1);
    expect(t.areas.find((a) => a.private)!.slots).toEqual([`${t.settings.privateGroup}:*`]);
  });
});
