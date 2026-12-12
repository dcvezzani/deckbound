import { describe, it, expect } from 'vitest';
import { ActionError, type TableState } from '@vct/shared';
import { ALEX, SAM, setup, ctx } from './helpers.js';

const copyOf = (s: TableState, seatId: string) =>
  Object.values(s.zones).find((z) => z.kind === 'player' && z.name === 'P1' && z.seatId === seatId)!;

/** Sam holds a card in Characters › P1, then leaves; the table has a seat count of 2. */
function table() {
  const { eng, deckZone } = setup([SAM]);
  eng.dispatch({ type: 'settings', seatLimit: 2 } as any, ALEX.playerId, ctx());
  eng.dispatch({ type: 'areaAdd', name: 'Characters' } as any, ALEX.playerId, ctx());
  const area = eng.state.areas.find((a) => a.name === 'Characters')!.id;
  eng.dispatch({ type: 'areaEdit', area, on: true }, ALEX.playerId, ctx());
  eng.dispatch({ type: 'zoneAdd', name: 'P1', layout: 'spread', perPlayer: true, area } as any, ALEX.playerId, ctx());
  eng.dispatch({ type: 'areaEdit', area, on: false }, ALEX.playerId, ctx());
  const samSeat = eng.state.seats.find((x) => x.playerId === SAM.playerId)!.id;
  const card = eng.state.zones[deckZone].cards[0];
  eng.dispatch({ type: 'move', cards: [card], to: copyOf(eng.state, samSeat).id }, SAM.playerId, ctx());
  eng.dispatch({ type: 'seatLeave', playerId: SAM.playerId, reason: 'kicked' }, null, ctx());
  return { eng, deckZone, samSeat, card };
}

describe('empty-seat-cleanup', () => {
  it('lowering the seat count names the seat and zone still holding cards', () => {
    const { eng } = table();
    let err: unknown;
    try {
      eng.dispatch({ type: 'settings', seatLimit: 1 } as any, ALEX.playerId, ctx());
    } catch (e) {
      err = e;
    }
    expect(err).toBeInstanceOf(ActionError);
    expect((err as ActionError).message).toBe("Sam's seat still holds cards in Characters › P1");
  });

  it('clearSeat moves the seat’s cards face down, clears vacated and logs it', () => {
    const { eng, deckZone, samSeat, card } = table();
    eng.dispatch({ type: 'clearSeat', seat: samSeat, to: deckZone }, ALEX.playerId, ctx());
    const s = eng.state;
    expect(s.zones[deckZone].cards).toContain(card);
    expect(s.cards[card].faceUp).toBe(false);
    expect(s.vacated).toEqual([]);
    expect(s.log.at(-1)!.text).toBe(`Alex cleared Sam's seat to ${s.zones[deckZone].name}`);
    // the seat count keeps the seat, and now it can go
    expect(s.seats.some((x) => x.id === samSeat)).toBe(true);
    eng.dispatch({ type: 'settings', seatLimit: 1 } as any, ALEX.playerId, ctx());
    expect(eng.state.seats).toHaveLength(1);
  });

  it('only the host clears, and not a taken seat', () => {
    const { eng, deckZone } = setup([SAM]);
    const samSeat = eng.state.seats.find((x) => x.playerId === SAM.playerId)!.id;
    expect(() => eng.dispatch({ type: 'clearSeat', seat: samSeat, to: deckZone }, SAM.playerId, ctx())).toThrow();
    expect(() => eng.dispatch({ type: 'clearSeat', seat: samSeat, to: deckZone }, ALEX.playerId, ctx())).toThrow(/sitting/);
  });
});
