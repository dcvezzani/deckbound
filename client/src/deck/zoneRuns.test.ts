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
  it('overlapping-columns: overlapping columns in a row form one group; a new row splits it; a lone one stays plain', () => {
    const col = (id: string, extra: Record<string, unknown> = {}) =>
      zone(id, { layout: 'column', overlap: true, ...extra });
    const runs = zoneRuns([
      zone('stock'),
      col('p1'),
      col('p2'),
      col('p3'),
      col('p4', { newRow: true }),
      col('p5'),
      zone('c1', { compact: true }),
      col('solo', { compact: true }),
      zone('table'),
    ]);
    expect(runs.map((r) => [r.kind, r.newRow, r.at])).toEqual([
      ['zone', false, 0],
      ['overlap', false, 1],
      ['overlap', true, 4],
      ['zone', false, 6],
      ['zone', false, 7],
      ['zone', false, 8],
    ]);
    const [, a, b] = runs;
    expect(a.kind === 'overlap' && a.items.map((i) => i.zone.id)).toEqual(['p1', 'p2', 'p3']);
    expect(b.kind === 'overlap' && b.items.map((i) => i.zone.id)).toEqual(['p4', 'p5']);
  });
  it('dice-fill-space: compact zones with 4 to 9 dice stay out of runs; other compact dice join them', () => {
    const dice = (id: string, ...counts: number[]) =>
      zone(id, {
        compact: true,
        layout: 'dice',
        dice: { dice: counts.map((count, i) => ({ key: `k${i}`, sides: 6, count })) },
      });
    const pile = (id: string) => zone(id, { compact: true, layout: 'pile' });
    const kinds = (...items: AreaItem[]) => zoneRuns(items).map((r) => r.kind);
    expect(kinds(pile('a'), pile('b'), dice('d', 2, 2), pile('c'), pile('e'))).toEqual([
      'compact',
      'zone',
      'compact',
    ]);
    expect(kinds(dice('d', 9), dice('e', 4))).toEqual(['zone', 'zone']);
    expect(kinds(pile('a'), dice('d', 3))).toEqual(['compact']);
    expect(kinds(pile('a'), dice('d', 6, 4))).toEqual(['compact']);
  });
});
