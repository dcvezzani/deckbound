import { afterEach, describe, expect, it, vi } from 'vitest';
import { POINT_MS, showPoint, usePoints } from './points';

describe('points', () => {
  afterEach(() => {
    usePoints.setState({ points: [] });
    vi.useRealTimers();
  });
  it('a point shows for three seconds; a newer one from the same player replaces it', () => {
    vi.useFakeTimers();
    showPoint({ playerId: 'p1', color: '#f00', handles: ['a'] });
    showPoint({ playerId: 'p2', color: '#0f0', handles: [], zone: 'z' });
    showPoint({ playerId: 'p1', color: '#f00', handles: ['b'] });
    expect(usePoints.getState().points.map((p) => p.handles[0] ?? p.zone)).toEqual(['z', 'b']);
    vi.advanceTimersByTime(POINT_MS);
    expect(usePoints.getState().points).toEqual([]);
  });
});
