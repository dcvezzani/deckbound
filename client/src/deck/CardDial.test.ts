import { describe, expect, it } from 'vitest';
import { effectiveAction } from './CardDial';

describe('dial-button-follows: the button does its current action', () => {
  it('keeps the current action while the ring offers it', () => {
    expect(effectiveAction(['select', 'flip', 'rotate'], 'flip', 'select')).toBe('flip');
  });
  it('gives way to its own action on a card that does not offer it', () => {
    expect(effectiveAction(['select', 'flip', 'rotate', 'point'], 'peek', 'select')).toBe('select');
  });
});
