import { describe, it, expect, beforeEach } from 'vitest';
import { expire, markerShown, noteMoved, useMarkers } from './markers';

describe('fading-player-markers', () => {
  beforeEach(() => useMarkers.setState({ recent: {}, showAll: false }));

  it('a moved card shows its marker for 5 s; each move has its own timer', () => {
    noteMoved(['a'], 1000);
    noteMoved(['b'], 4000);
    const s = () => useMarkers.getState();
    expect(markerShown(s(), 'a', 5999)).toBe(true);
    expect(markerShown(s(), 'a', 6001)).toBe(false);
    expect(markerShown(s(), 'b', 6001)).toBe(true);
    expire(6001);
    expect(Object.keys(s().recent)).toEqual(['b']);
    expect(markerShown(s(), 'c', 0)).toBe(false);
  });

  it('Show markers shows every marker', () => {
    useMarkers.getState().setShowAll(true);
    expect(markerShown(useMarkers.getState(), 'anything', 1e12)).toBe(true);
  });
});
