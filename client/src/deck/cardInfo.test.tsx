import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import type { TableView } from '@vct/shared';
import { FullView, cardInfoModel } from './CardInfo';
import { isDoubleTap } from './gestures';

afterEach(cleanup);
// full view opens in the mode last used on this device: these tests read the details
beforeEach(() => localStorage.setItem('deckbound.fullView', 'details'));

const view = {
  me: { playerId: 'p-alex', seatId: 's1', isHost: true, spectator: false },
  seats: [
    { id: 's1', name: 'Alex', playerId: 'p-alex' },
    { id: 's2', name: 'Sam', playerId: 'p-sam' },
  ],
  decks: [
    {
      id: 'd1',
      sourceDeckId: null,
      versionId: null,
      name: 'Monsters',
      homeZoneId: 'z1',
      defs: [
        {
          id: 'gob',
          name: 'Goblin',
          count: 3,
          description: 'Sneaky and quick.',
          metadata: { cost: 2, type: 'Monster', tags: ['small', 'green'] },
          abilities: [{ trigger: 'On play', effect: 'Draw', value: 1, target: 'you' }],
        },
      ],
    },
  ],
  zones: [
    {
      id: 'z1',
      name: 'Draw',
      kind: 'shared',
      seatId: null,
      layout: 'pile',
      cards: [
        { h: 'hA', faceUp: false, known: false },
        { h: 'hB', faceUp: true, known: true, deck: 'd1', def: 'gob', copyNo: 2, copyOf: 3 },
      ],
    },
    {
      id: 'hand:s2',
      name: 'Hand',
      kind: 'hand',
      seatId: 's2',
      layout: 'spread',
      cards: [{ h: 'hC', faceUp: false, known: false }],
    },
  ],
} as unknown as TableView;

describe('card info', () => {
  it('a visible card shows its name, copy, description, properties and abilities, and where it is', () => {
    render(<FullView view={view} h="hB" onClose={() => {}} />);
    const info = screen.getByTestId('card-info');
    expect(screen.getByRole('dialog', { name: 'Card full view' }).textContent).toContain('Goblin');
    expect(screen.getByTestId('copy-of').textContent).toContain('Copy 2 of 3');
    expect(info.textContent).toContain('Sneaky and quick.');
    expect(info.textContent).toContain('cost');
    expect(info.textContent).toContain('2');
    expect(info.textContent).toContain('Monster');
    expect(info.textContent).toContain('small, green');
    expect(info.textContent).toContain('On play');
    expect(info.textContent).toContain('Draw, card 2 of 2');
  });

  it('a hidden card shows only its back and place: no name, properties or copy number', () => {
    render(<FullView view={view} h="hC" onClose={() => {}} />);
    expect(screen.getByTestId('hidden-info').textContent).toContain("In Sam's hand");
    const info = screen.getByTestId('card-info');
    expect(info.textContent).not.toContain('Goblin');
    expect(info.textContent).not.toContain('cost');
    expect(screen.queryByTestId('copy-of')).toBeNull();
    const hidden = cardInfoModel(view, 'hA')!;
    expect(hidden.where).toBe('Draw, card 1 of 2');
    expect(hidden.def).toBeUndefined();
  });
});

describe('double tap', () => {
  const t = (h: string, at: number, x = 0) => ({ h, t: at, x, y: 0 });
  it('is a second tap on the same card within 300 ms and close by', () => {
    expect(isDoubleTap(t('a', 0), t('a', 250))).toBe(true);
    expect(isDoubleTap(t('a', 0), t('a', 400))).toBe(false);
    expect(isDoubleTap(t('a', 0), t('b', 100))).toBe(false);
    expect(isDoubleTap(t('a', 0), t('a', 100, 80))).toBe(false);
    expect(isDoubleTap(null, t('a', 100))).toBe(false);
  });
});
