import { afterEach, describe, expect, it, vi } from 'vitest';
import { RIFFLE_MS, actorLabel, riffle } from './anims';

// shuffle-animation: the riffle layer over a pile
function pile(withCard = true) {
  const el = document.createElement('div');
  el.className = 'dk-pile';
  if (withCard) el.innerHTML = '<div class="card" data-h="h1" data-t="card:h1" aria-label="Face-down card"></div>';
  document.body.appendChild(el);
  return el;
}

describe('riffle', () => {
  afterEach(() => {
    document.body.innerHTML = '';
    vi.useRealTimers();
  });

  it('draws six copies of the top card over the pile, without its handles, and removes itself', () => {
    vi.useFakeTimers();
    const layer = riffle(pile())!;
    expect(layer.dataset.testid).toBe('riffle');
    expect(layer.children).toHaveLength(6);
    expect(layer.querySelector('[data-h], [data-t], [aria-label]')).toBeNull();
    expect(document.querySelectorAll('[data-h]')).toHaveLength(1);
    vi.advanceTimersByTime(RIFFLE_MS + 300);
    expect(document.querySelector('.dk-riffle')).toBeNull();
  });

  it('draws nothing for an empty pile or with reduced motion', () => {
    expect(riffle(pile(false))).toBeNull();
    expect(riffle(pile(), { reduced: true })).toBeNull();
    expect(document.querySelector('.dk-riffle')).toBeNull();
  });

  it("labels another player's shuffle with their name in their color, then goes", () => {
    vi.useFakeTimers();
    const el = actorLabel(pile(), 'Dave', '#2255ee');
    expect(el.textContent).toBe('Dave');
    expect(el.style.color).toBe('rgb(255, 255, 255)');
    vi.advanceTimersByTime(1300);
    expect(document.querySelector('.dk-anim-actor')).toBeNull();
  });
});
