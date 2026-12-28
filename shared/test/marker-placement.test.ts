import { describe, it, expect } from 'vitest';
import { ActionError, ActionSchema } from '@vct/shared';
import { ALEX, KIM, SAM, setup, ctx, goblinDeck } from './helpers.js';

describe('marker-placement: where markers sit on a deck’s cards', () => {
  it('a seated player sets the spot for the whole deck; it is logged; other decks keep theirs', () => {
    const { eng } = setup([SAM]);
    eng.dispatch({ type: 'loadDeck', deck: goblinDeck('d2') }, ALEX.playerId, ctx());
    eng.dispatch({ type: 'markerSpot', deck: 'd1', spot: { x: 0.1, y: 0.9 } }, SAM.playerId, ctx());
    expect(eng.state.decks.d1.markerSpot).toEqual({ x: 0.1, y: 0.9 });
    expect(eng.state.decks.d2.markerSpot).toBeUndefined();
    expect(eng.state.log.at(-1)!.text).toBe('Sam moved the Standard markers');
  });

  it('null resets it to the corner; a reset with nothing set changes nothing', () => {
    const { eng } = setup([SAM]);
    eng.dispatch({ type: 'markerSpot', deck: 'd1', spot: { x: 0.5, y: 0.5 } }, ALEX.playerId, ctx());
    eng.dispatch({ type: 'markerSpot', deck: 'd1', spot: null }, ALEX.playerId, ctx());
    expect(eng.state.decks.d1.markerSpot).toBeUndefined();
    expect(eng.state.log.at(-1)!.text).toBe('Alex reset the Standard markers');
    const n = eng.state.log.length;
    eng.dispatch({ type: 'markerSpot', deck: 'd1', spot: null }, ALEX.playerId, ctx());
    expect(eng.state.log.length).toBe(n);
  });

  it('refuses spectators, unknown decks and points off the card', () => {
    const { eng } = setup([SAM]);
    eng.dispatch({ type: 'spectate', player: KIM }, null, ctx());
    expect(() =>
      eng.dispatch({ type: 'markerSpot', deck: 'd1', spot: { x: 0.5, y: 0.5 } }, KIM.playerId, ctx()),
    ).toThrow(ActionError);
    expect(() =>
      eng.dispatch({ type: 'markerSpot', deck: 'nope', spot: { x: 0.5, y: 0.5 } }, SAM.playerId, ctx()),
    ).toThrow(ActionError);
    expect(ActionSchema.safeParse({ type: 'markerSpot', deck: 'd1', spot: { x: 1.5, y: 0.5 } }).success).toBe(
      false,
    );
    expect(ActionSchema.safeParse({ type: 'markerSpot', deck: 'd1', spot: null }).success).toBe(true);
  });

  it('is allowed out of turn under the strict rule, and can be undone', () => {
    const { eng } = setup([SAM]);
    eng.dispatch({ type: 'setMode', mode: 'turn' }, ALEX.playerId, ctx());
    eng.dispatch({ type: 'settings', turnRule: 'strict' } as never, ALEX.playerId, ctx());
    const notMine =
      eng.state.turn.active === eng.state.seats.find((x) => x.playerId === SAM.playerId)!.id ? ALEX : SAM;
    eng.dispatch({ type: 'markerSpot', deck: 'd1', spot: { x: 0.2, y: 0.8 } }, notMine.playerId, ctx());
    expect(eng.state.decks.d1.markerSpot).toEqual({ x: 0.2, y: 0.8 });
    eng.dispatch({ type: 'undo' }, notMine.playerId, ctx());
    expect(eng.state.decks.d1.markerSpot).toBeUndefined();
  });
});
