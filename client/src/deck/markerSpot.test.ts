import { describe, expect, it } from 'vitest';
import { markerStyle, spotFromPoint } from './markerSpot';

describe('marker-placement helpers', () => {
  const rect = { left: 100, top: 50, width: 200, height: 300 };

  it('spotFromPoint gives fractions of the card and keeps them on it', () => {
    expect(spotFromPoint(rect, 150, 200)).toEqual({ x: 0.25, y: 0.5 });
    expect(spotFromPoint(rect, 20, 900)).toEqual({ x: 0, y: 1 });
    expect(spotFromPoint({ ...rect, width: 0 }, 150, 200)).toEqual({ x: 0, y: 0 });
  });

  it('markerStyle centres the badge on the spot, clamped inside the card; no spot keeps the corner', () => {
    expect(markerStyle(undefined)).toBeUndefined();
    expect(markerStyle({ x: 0.1, y: 0.9 })).toEqual({
      left: 'clamp(11px, 10%, calc(100% - 11px))',
      top: 'clamp(9px, 90%, calc(100% - 9px))',
      transform: 'translate(-50%, -50%)',
    });
  });
});
