import { describe, expect, it } from 'vitest';
import { zoneRuns, type AreaItem } from './store';

const zone = (id: string, extra: Record<string, unknown> = {}): AreaItem =>
  ({ kind: 'zone', slot: id, zone: { id, name: id, cards: [], ...extra } }) as unknown as AreaItem;

describe('zone-rows-and-width: zone runs', () => {
  it('gathers compact zones in a row; a new row starts a new run; a lone compact zone stays alone', () => {
    const runs = zoneRuns([
      zone('discard'),
      zone('stock'),
      zone('p1', { compact: true, newRow: true }),
      zone('p2', { compact: true }),
      zone('p3', { compact: true }),
      zone('table'),
      zone('solo', { compact: true }),
      zone('q1', { compact: true, newRow: true }),
    ]);
    expect(runs.map((r) => [r.kind, r.newRow, r.at])).toEqual([
      ['zone', false, 0],
      ['zone', false, 1],
      ['compact', true, 2],
      ['zone', false, 5],
      ['zone', false, 6],
      ['zone', true, 7],
    ]);
    const run = runs[2];
    expect(run.kind === 'compact' && run.items.map((i) => i.zone.id)).toEqual(['p1', 'p2', 'p3']);
  });
});
