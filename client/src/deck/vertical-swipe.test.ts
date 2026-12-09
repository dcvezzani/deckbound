import { describe, it, expect } from 'vitest';
import { detailsScrolls, verticalSwipe } from './handling';

describe('full-view-swipes: verticalSwipe', () => {
  it('a long enough travel swipes up or down', () => {
    expect(verticalSwipe(-60, 0)).toBe('up');
    expect(verticalSwipe(100, 0)).toBe('down');
    expect(verticalSwipe(-59, 0)).toBeNull();
    expect(verticalSwipe(30, 0.1)).toBeNull();
  });
  it('a short quick flick swipes too, but not a tiny one', () => {
    expect(verticalSwipe(-25, -0.8)).toBe('up');
    expect(verticalSwipe(25, 0.8)).toBe('down');
    expect(verticalSwipe(10, 2)).toBeNull();
    // a flick back against the travel does not count
    expect(verticalSwipe(30, -0.8)).toBeNull();
  });
});

describe('full-view-swipes: detailsScrolls', () => {
  const el = (scrollTop: number) => ({ scrollTop, scrollHeight: 1000, clientHeight: 400 });
  it('text that fits never scrolls', () => {
    expect(detailsScrolls('down', null)).toBe(false);
    expect(detailsScrolls('down', { scrollTop: 0, scrollHeight: 400, clientHeight: 400 })).toBe(false);
  });
  it('at the top a finger moving down swipes, moving up scrolls', () => {
    expect(detailsScrolls('down', el(0))).toBe(false);
    expect(detailsScrolls('up', el(0))).toBe(true);
  });
  it('in the middle both scroll; at the bottom moving up swipes', () => {
    expect(detailsScrolls('down', el(300))).toBe(true);
    expect(detailsScrolls('up', el(300))).toBe(true);
    expect(detailsScrolls('up', el(600))).toBe(false);
    expect(detailsScrolls('down', el(600))).toBe(true);
  });
});
