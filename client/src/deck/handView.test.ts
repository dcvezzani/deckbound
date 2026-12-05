import { beforeEach, describe, expect, it } from 'vitest';
import { effectiveHandView, handCollapsed, readHandChoice, useHand } from './handView';

describe('collapsible-hands', () => {
  beforeEach(() => localStorage.clear());
  it('my choice wins over the table default; Table default follows it (missing = open)', () => {
    expect(effectiveHandView('default', undefined)).toBe('open');
    expect(effectiveHandView('default', 'auto')).toBe('auto');
    expect(effectiveHandView('open', 'collapsed')).toBe('open');
  });
  it('collapsed, collapse when empty, the quick toggle and a temporary open', () => {
    const c = (
      view: 'open' | 'collapsed' | 'auto',
      count: number,
      manual: 'open' | 'collapsed' | null = null,
      temp = false,
    ) => handCollapsed({ view, count, manual, temp });
    expect(c('open', 0)).toBe(false);
    expect(c('collapsed', 3)).toBe(true);
    expect(c('auto', 0)).toBe(true);
    expect(c('auto', 1)).toBe(false);
    expect(c('collapsed', 0, 'open')).toBe(false);
    expect(c('open', 2, 'collapsed')).toBe(true);
    expect(c('collapsed', 0, 'collapsed', true)).toBe(false);
  });
  it('the choice is remembered per table on this device', () => {
    useHand.getState().choose('t1', 'collapsed');
    expect(readHandChoice('t1')).toBe('collapsed');
    expect(readHandChoice('t2')).toBe('default');
    useHand.getState().choose('t1', 'default');
    expect(readHandChoice('t1')).toBe('default');
  });
});
