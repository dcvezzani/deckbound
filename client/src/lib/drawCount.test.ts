import { afterEach, describe, expect, it, vi } from 'vitest';
import { drawCountFor, getDrawCount, setDrawCount, useDrawCount } from './drawCount';

const view = (player: string, drawCount?: number) => ({
  id: 't1',
  me: { playerId: player },
  settings: { drawCount },
});

describe('draw-count', () => {
  afterEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('is 1, then the table default, then the player own pick', () => {
    expect(drawCountFor(view('sam'))).toBe(1);
    expect(drawCountFor(view('sam', 2))).toBe(2);
    setDrawCount('t1', 'sam', 3);
    expect(drawCountFor(view('sam', 2))).toBe(3);
    setDrawCount('t1', 'sam', null);
    expect(drawCountFor(view('sam', 2))).toBe(2);
  });

  it('is kept per table and per player', () => {
    setDrawCount('t1', 'sam', 3);
    expect(getDrawCount('t1', 'dave')).toBeNull();
    expect(getDrawCount('t2', 'sam')).toBeNull();
    expect(getDrawCount('t1', 'sam')).toBe(3);
  });

  it('works from memory when storage is blocked, and tells the button', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    const before = useDrawCount.getState().version;
    setDrawCount('t9', 'sam', 4);
    expect(getDrawCount('t9', 'sam')).toBe(4);
    expect(useDrawCount.getState().version).toBe(before + 1);
  });
});
