import { describe, expect, it } from 'vitest';
import type { CardDef } from '@vct/shared';
import { applyBulk, summarize } from './bulkEdit';

const card = (id: string, over: Partial<CardDef> = {}): CardDef => ({
  id,
  name: id,
  count: 1,
  metadata: {},
  ...over,
});
const A = 'a'.repeat(64);
const B = 'b'.repeat(64);

describe('bulk-card-edit: summarize', () => {
  it('shows shared values and Mixed, and which properties all or some cards have', () => {
    const s = summarize([
      card('c1', { name: 'IMG_1', count: 1, backImageId: A, metadata: { type: 'rules', cost: 2 } }),
      card('c2', { name: 'IMG_2', count: 1, backImageId: A, metadata: { type: 'rules', cost: 3 } }),
      card('c3', { name: 'IMG_3', count: 1, backImageId: A, metadata: { cost: 3 } }),
    ]);
    expect(s.total).toBe(3);
    expect(s.name).toEqual({ mixed: true });
    expect(s.count).toEqual({ mixed: false, value: 1 });
    expect(s.back).toEqual({ mixed: false, value: A });
    expect(s.description).toEqual({ mixed: false, value: '' });
    expect(s.props).toEqual([
      { key: 'type', type: 'text', value: null, have: 2 },
      { key: 'cost', type: 'number', value: null, have: 3 },
    ]);
  });
  it('a property every card has with one value is shared', () => {
    const s = summarize([
      card('c1', { metadata: { tags: ['a', 'b'] } }),
      card('c2', { metadata: { tags: ['a', 'b'] } }),
    ]);
    expect(s.props).toEqual([{ key: 'tags', type: 'list', value: 'a, b', have: 2 }]);
  });
});

describe('bulk-card-edit: applyBulk', () => {
  const deck = [
    card('i1', { name: 'Instructions' }),
    card('c1', {
      name: 'IMG_0994',
      description: 'one',
      backImageId: A,
      metadata: { type: 'rules', cost: 1 },
    }),
    card('c2', { name: 'IMG_0995', metadata: { cost: 2 } }),
    card('c3', { name: 'IMG_0996', backImageId: B, metadata: { type: 'page' } }),
  ];
  const sel = new Set(['c3', 'c1', 'c2']);

  it('names and numbers the selected cards in list order, leaving the rest alone', () => {
    const out = applyBulk(deck, sel, { name: { text: 'Instructions', number: true } });
    expect(out.map((c) => c.name)).toEqual([
      'Instructions',
      'Instructions 1',
      'Instructions 2',
      'Instructions 3',
    ]);
    expect(out[0]).toBe(deck[0]);
    expect(out[1].description).toBe('one');
    expect(out[3].backImageId).toBe(B);
  });
  it('one name for all', () => {
    expect(applyBulk(deck, sel, { name: { text: 'Rules', number: false } }).map((c) => c.name)).toEqual([
      'Instructions',
      'Rules',
      'Rules',
      'Rules',
    ]);
  });
  it('sets a property on all (adding it where missing) and keeps their other properties', () => {
    const out = applyBulk(deck, sel, { setProps: { type: 'rules' } });
    expect(out.slice(1).map((c) => c.metadata)).toEqual([
      { type: 'rules', cost: 1 },
      { cost: 2, type: 'rules' },
      { type: 'rules' },
    ]);
  });
  it('removes a property from all', () => {
    expect(
      applyBulk(deck, sel, { removeProps: ['cost'] })
        .slice(1)
        .map((c) => c.metadata),
    ).toEqual([{ type: 'rules' }, {}, { type: 'page' }]);
  });
  it('the deck back clears their own backs; a chosen back is set on all', () => {
    expect(
      applyBulk(deck, sel, { back: null })
        .slice(1)
        .map((c) => c.backImageId),
    ).toEqual([undefined, undefined, undefined]);
    expect(
      applyBulk(deck, sel, { back: B })
        .slice(1)
        .map((c) => c.backImageId),
    ).toEqual([B, B, B]);
  });
  it('copies and description; untouched fields keep each card its own', () => {
    const out = applyBulk(deck, sel, { count: 2 });
    expect(out.slice(1).map((c) => [c.name, c.count, c.description])).toEqual([
      ['IMG_0994', 2, 'one'],
      ['IMG_0995', 2, undefined],
      ['IMG_0996', 2, undefined],
    ]);
    expect(applyBulk(deck, sel, { description: '' })[1].description).toBeUndefined();
    expect(applyBulk(deck, sel, { description: 'Rules page' })[2].description).toBe('Rules page');
  });
  it('does not change the cards it was given', () => {
    applyBulk(deck, sel, { setProps: { x: 1 }, removeProps: ['cost'] });
    expect(deck[1].metadata).toEqual({ type: 'rules', cost: 1 });
  });
});
