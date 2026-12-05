import { afterEach, describe, expect, it } from 'vitest';
import { dropMode, getDropMode, setDropMode } from './dropPrefs';

afterEach(() => localStorage.clear());

describe('in-place-drop: drop mode (2.1)', () => {
  it('defaults to the lens and remembers the choice', () => {
    expect(getDropMode()).toBe('lens');
    setDropMode('inplace');
    expect(getDropMode()).toBe('inplace');
    expect(localStorage.getItem('deckbound.dropMode')).toBe('inplace');
    localStorage.setItem('deckbound.dropMode', 'garbage');
    expect(getDropMode()).toBe('inplace'); // this page's memory
  });
  it('piles always use the lens; a zone setting wins over the device default', () => {
    expect(dropMode({ layout: 'pile', drop: 'inplace' }, 'inplace')).toBe('lens');
    expect(dropMode({ layout: 'column', drop: 'default' }, 'inplace')).toBe('inplace');
    expect(dropMode({ layout: 'column' }, 'lens')).toBe('lens');
    expect(dropMode({ layout: 'spread', drop: 'lens' }, 'inplace')).toBe('lens');
    expect(dropMode({ layout: 'spread', drop: 'inplace' }, 'lens')).toBe('inplace');
    expect(dropMode({ layout: 'free', drop: 'inplace' }, 'inplace')).toBe('lens');
  });
});
