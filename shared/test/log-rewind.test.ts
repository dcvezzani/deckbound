import { describe, it, expect } from 'vitest';
import { ActionError, REWIND_MAX, type AnyAction } from '@vct/shared';
import { ALEX, SAM, setup, ctx, zoneByName, hand } from './helpers.js';

function table() {
  const { eng, deckZone } = setup([SAM]);
  const discard = zoneByName(eng.state, 'Discard').id;
  let now = 1000;
  const go = (a: AnyAction, who = ALEX.playerId) => eng.dispatch(a, who, ctx({ now: (now += 1000) }));
  const top = () => eng.state.zones[deckZone].cards[0];
  const lastLog = () => eng.state.log.at(-1)!;
  return { eng, deckZone, discard, go, top, lastLog };
}
function expectFail(f: () => unknown, code: string) {
  try {
    f();
  } catch (e) {
    expect(e).toBeInstanceOf(ActionError);
    expect((e as ActionError).code).toBe(code);
    return;
  }
  throw new Error(`expected ${code}`);
}

describe('log-rewind', () => {
  it('goes back three actions: cards return, the log records it, and it is announced', () => {
    const { eng, deckZone, discard, go, top, lastLog } = table();
    go({ type: 'flip', cards: [top()] });
    const mark = lastLog().id;
    const flipped = structuredClone(eng.state.zones);
    go({ type: 'move', cards: [top()], to: discard }, SAM.playerId);
    go({ type: 'move', cards: [top()], to: hand(eng.state, ALEX.playerId).id });
    go({ type: 'move', cards: [top()], to: discard }, SAM.playerId);
    expect(eng.rewindable()).toContain(mark);
    const logLen = eng.state.log.length;
    go({ type: 'rewind', to: mark });
    expect(eng.state.zones[deckZone].cards).toEqual(flipped[deckZone].cards);
    expect(eng.state.zones[discard].cards).toEqual([]);
    expect(eng.state.log.length).toBe(logLen + 1);
    expect(lastLog().text).toMatch(/^Alex went back to “Alex .*”, undoing 3 actions$/);
    expect(lastLog().announce).toBe(true);
  });

  it('can be undone by its player, and gone back past', () => {
    const { eng, discard, go, top, lastLog } = table();
    go({ type: 'move', cards: [top()], to: discard });
    const one = lastLog().id;
    go({ type: 'move', cards: [top()], to: discard });
    const two = lastLog().id;
    go({ type: 'move', cards: [top()], to: discard });
    go({ type: 'rewind', to: one });
    expect(eng.state.zones[discard].cards).toHaveLength(1);
    go({ type: 'undo' });
    expect(eng.state.zones[discard].cards).toHaveLength(3);
    go({ type: 'rewind', to: one });
    // the states after the target stay: going back past the rewind
    go({ type: 'rewind', to: two });
    expect(eng.state.zones[discard].cards).toHaveLength(2);
  });

  it('keeps only the last 50 states; the newest is now and cannot be gone back to', () => {
    const { eng, discard, go, top } = table();
    const c = top();
    for (let i = 0; i < 60; i++) go({ type: 'flip', cards: [c] });
    expect(discard).toBeTruthy();
    expect(eng.history).toHaveLength(REWIND_MAX);
    expect(eng.rewindable()).toHaveLength(REWIND_MAX - 1);
    expectFail(() => go({ type: 'rewind', to: eng.history[REWIND_MAX - 1].logId }), 'NO_HISTORY');
    expectFail(() => go({ type: 'rewind', to: 1 }), 'NO_HISTORY');
  });

  it('a seat change is a limit; turn and settings changes are not states', () => {
    const { eng, discard, go, top, lastLog } = table();
    go({ type: 'move', cards: [top()], to: discard });
    const before = lastLog().id;
    eng.dispatch(
      { type: 'seatJoin', player: { playerId: 'kim', name: 'Kim', color: '#123456' } } as AnyAction,
      null,
      ctx({ now: 50_000 }),
    );
    expect(eng.rewindable()).not.toContain(before);
    go({ type: 'move', cards: [top()], to: discard });
    const n = eng.history.length;
    go({ type: 'setMode', mode: 'turn' } as AnyAction);
    expect(eng.history.length).toBe(n);
    expect(eng.state.seats.some((s) => s.playerId === 'kim')).toBe(true);
  });

  it('spectators cannot go back, and seats, mode and area locks are kept', () => {
    const { eng, discard, go, top, lastLog } = table();
    go({ type: 'move', cards: [top()], to: discard });
    const mark = lastLog().id;
    go({ type: 'move', cards: [top()], to: discard });
    go({ type: 'setMode', mode: 'turn' } as AnyAction);
    go({ type: 'rewind', to: mark });
    expect(eng.state.mode).toBe('turn');
    expect(eng.state.areaLocks[eng.state.areas[0].id]).toBe(ALEX.playerId);
    eng.dispatch(
      { type: 'spectate', player: { playerId: 'zed', name: 'Zed', color: '#654321' } } as AnyAction,
      null,
      ctx(),
    );
    expectFail(() => eng.dispatch({ type: 'rewind', to: mark }, 'zed', ctx({ now: 99_000 })), 'SPECTATOR');
  });
});
