import { describe, it, expect } from 'vitest';
import type { LogView } from '@vct/shared';
import { turnPlayCounts } from './logMarks';

let id = 0;
const e = (kind: LogView['kind'], actor: string | null, played?: number): LogView => ({
  id: ++id,
  at: 0,
  actor,
  text: '',
  kind,
  ...(played ? { played } : {}),
});

describe('turnPlayCounts', () => {
  it('counts per player since the last turn entry and resets at each one', () => {
    const before = e('action', 'a', 1);
    const t1 = e('turn', 'a');
    const p1 = e('action', 'a', 1);
    const p2 = e('action', 'a', 2);
    const other = e('action', 'b', 1);
    const draw = e('action', 'a');
    const t2 = e('turn', 'a');
    const p3 = e('action', 'b', 1);
    const m = turnPlayCounts([before, t1, p1, p2, other, draw, t2, p3]);
    expect(m.has(before.id)).toBe(false);
    expect(m.get(p1.id)).toBe(1);
    expect(m.get(p2.id)).toBe(3);
    expect(m.get(other.id)).toBe(1);
    expect(m.has(draw.id)).toBe(false);
    expect(m.get(p3.id)).toBe(1);
  });
  it('gives no counts without turn entries', () => {
    expect(turnPlayCounts([e('action', 'a', 2)]).size).toBe(0);
  });
});
