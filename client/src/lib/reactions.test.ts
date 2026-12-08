import { afterEach, describe, expect, it, vi } from 'vitest';
import type { ChatMessage } from '@vct/shared';
import { BUBBLE_MS, bubbleOf, showReaction, useReactions } from './reactions';

const msg = (o: Partial<ChatMessage>): ChatMessage => ({
  id: 1,
  channel: 'table:t1',
  at: 0,
  playerId: 'sam',
  name: 'Sam',
  color: '#fff',
  text: '',
  ...o,
});

afterEach(() => {
  vi.useRealTimers();
  useReactions.setState({ bubbles: [] });
});

describe('player-reactions: bubbles', () => {
  it('turns a live reaction into a bubble for its table', () => {
    expect(bubbleOf(msg({ reaction: 'wow' }))).toMatchObject({
      tableId: 't1',
      playerId: 'sam',
      name: 'Sam',
      text: 'Wow! Great play',
    });
  });
  it('ignores plain messages, lobby messages and system lines', () => {
    expect(bubbleOf(msg({ text: 'hi' }))).toBeNull();
    expect(bubbleOf(msg({ channel: 'lobby', reaction: 'gg' }))).toBeNull();
    expect(bubbleOf(msg({ playerId: null, reaction: 'gg' }))).toBeNull();
  });
  it('shows a bubble and takes it down after BUBBLE_MS', () => {
    vi.useFakeTimers();
    showReaction(msg({ id: 7, reaction: 'gg' }));
    expect(useReactions.getState().bubbles.map((b) => b.key)).toEqual([7]);
    vi.advanceTimersByTime(BUBBLE_MS + 1);
    expect(useReactions.getState().bubbles).toEqual([]);
  });
});
