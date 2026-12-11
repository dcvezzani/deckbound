import { describe, expect, it } from 'vitest';
import { resetZoom } from './zoom';

function setup(scale: number | undefined) {
  document.head.innerHTML = '<meta name="viewport" content="width=device-width, initial-scale=1">';
  const frames: (() => void)[] = [];
  const win = {
    visualViewport: scale === undefined ? undefined : { scale },
    requestAnimationFrame: (f: () => void) => frames.push(f),
  } as unknown as Window;
  const meta = () => document.querySelector('meta[name="viewport"]')!.getAttribute('content');
  return { win, frames, meta };
}

describe('resetZoom', () => {
  it('caps maximum-scale while zoomed, then restores the viewport on the next frame', () => {
    const { win, frames, meta } = setup(1.6);
    expect(resetZoom(document, win)).toBe(true);
    expect(meta()).toBe('width=device-width, initial-scale=1, maximum-scale=1');
    frames.forEach((f) => f());
    expect(meta()).toBe('width=device-width, initial-scale=1');
  });

  it('does nothing at scale 1 or without visualViewport', () => {
    for (const s of [1, undefined]) {
      const { win, frames, meta } = setup(s);
      expect(resetZoom(document, win)).toBe(false);
      expect(frames).toHaveLength(0);
      expect(meta()).toBe('width=device-width, initial-scale=1');
    }
  });
});
