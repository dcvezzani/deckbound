import { describe, expect, it } from 'vitest';
import { pagesFor } from './selPages';

describe('selection-bar-pages: pagesFor', () => {
  it('one page when everything fits', () => {
    expect(pagesFor([50, 60, 50], 160, 70)).toEqual([[0, 1, 2]]);
  });
  it('pages in order, leaving room for More…', () => {
    expect(pagesFor([50, 60, 50, 70, 60, 80], 200, 70)).toEqual([[0, 1], [2, 3], [4], [5]]);
  });
  it('an action wider than a page gets its own', () => {
    expect(pagesFor([40, 200, 40], 150, 60)).toEqual([[0], [1], [2]]);
  });
  it('no actions, one empty page', () => {
    expect(pagesFor([], 100, 50)).toEqual([[]]);
  });
});
