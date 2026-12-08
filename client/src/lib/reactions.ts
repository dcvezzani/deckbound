import { create } from 'zustand';
import { reactionById, type ChatMessage } from '@vct/shared';

/** player-reactions: how long a bubble stays up. */
export const BUBBLE_MS = 3000;

export interface Bubble {
  key: number;
  tableId: string;
  playerId: string;
  name: string;
  emoji: string;
  text: string;
}

interface ReactionsState {
  bubbles: Bubble[];
  add(b: Bubble): void;
  remove(key: number): void;
}

export const useReactions = create<ReactionsState>((set) => ({
  bubbles: [],
  add: (b) => set((s) => ({ bubbles: [...s.bubbles, b].slice(-6) })),
  remove: (key) => set((s) => ({ bubbles: s.bubbles.filter((b) => b.key !== key) })),
}));

/** A live room-chat message that is a reaction, as a bubble (null for anything else). */
export function bubbleOf(m: ChatMessage): Bubble | null {
  if (!m.reaction || !m.playerId || !m.channel.startsWith('table:')) return null;
  const r = reactionById(m.reaction);
  if (!r) return null;
  return {
    key: m.id,
    tableId: m.channel.slice(6),
    playerId: m.playerId,
    name: m.name,
    emoji: r.emoji,
    text: r.text,
  };
}

/** Show a live reaction for BUBBLE_MS. */
export function showReaction(m: ChatMessage) {
  const b = bubbleOf(m);
  if (!b) return;
  useReactions.getState().add(b);
  setTimeout(() => useReactions.getState().remove(b.key), BUBBLE_MS);
}
