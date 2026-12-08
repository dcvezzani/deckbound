import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import { REACTIONS, type ReactionId, type TableView } from '@vct/shared';
import { getSocket, useApp } from '../store/app';
import { useReactions } from '../lib/reactions';
import { useDeck } from './store';

/** player-reactions: the ☺ button in the hand header and its tray of preset reactions. */
export function ReactButton({ tableId }: { tableId: string }) {
  const [open, setOpen] = useState(false);
  const carrying = useDeck((s) => !!s.drag);
  const btn = useRef<HTMLButtonElement>(null);
  const tray = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState<{ right: number; bottom: number } | null>(null);
  useLayoutEffect(() => {
    if (!open || !btn.current) return;
    const r = btn.current.getBoundingClientRect();
    // kept on screen: the tray is at most 340 wide, with an 8px gutter
    const w = Math.min(340, window.innerWidth - 16);
    const right = Math.min(Math.max(8, window.innerWidth - r.right), window.innerWidth - w - 8);
    setAt({ right, bottom: window.innerHeight - r.top + 6 });
  }, [open]);
  useEffect(() => {
    if (!open) return;
    const down = (e: PointerEvent) => {
      const t = e.target as Node;
      if (!tray.current?.contains(t) && !btn.current?.contains(t)) setOpen(false);
    };
    const key = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('pointerdown', down, true);
    document.addEventListener('keydown', key);
    return () => {
      document.removeEventListener('pointerdown', down, true);
      document.removeEventListener('keydown', key);
    };
  }, [open]);
  useEffect(() => {
    if (carrying) setOpen(false);
  }, [carrying]);
  if (carrying) return null;
  const send = async (reaction: ReactionId) => {
    setOpen(false);
    try {
      await getSocket()?.request({ t: 'chat.react', tableId, reaction });
    } catch (e: any) {
      useApp.getState().toast(e.message, 'error');
    }
  };
  return (
    <>
      <button
        ref={btn}
        className="dk-react"
        aria-label="React"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        {'☺'}
      </button>
      {open &&
        at &&
        createPortal(
          <div
            ref={tray}
            className="dk-react-tray"
            role="menu"
            aria-label="Reactions"
            style={{ right: at.right, bottom: at.bottom }}
          >
            {REACTIONS.map((r) => (
              <button key={r.id} role="menuitem" onClick={() => void send(r.id)}>
                <span aria-hidden>{r.emoji}</span> {r.text}
              </button>
            ))}
          </div>,
          document.body,
        )}
    </>
  );
}

/** player-reactions: bubbles rising from the sender's chip, or stacked at the top when the chip is not on screen. */
export function ReactionBubbles({ view }: { view: TableView }) {
  const all = useReactions((s) => s.bubbles);
  const bubbles = all.filter((b) => b.tableId === view.id);
  if (!bubbles.length) return null;
  const board = document.querySelector('.dk-board')?.getBoundingClientRect();
  let stacked = 0;
  return createPortal(
    <div className="dk-reactions" aria-live="polite">
      {bubbles.map((b) => {
        const seat = view.seats.find((s) => s.playerId === b.playerId);
        const chip = seat
          ? document.querySelector<HTMLElement>(`[data-chip="${CSS.escape(seat.id)}"]`)
          : null;
        const r = chip?.getBoundingClientRect();
        const row = chip?.closest('.dk-chips')?.getBoundingClientRect();
        const onScreen =
          !!r && !!row && r.width > 0 && r.left + r.width / 2 > row.left && r.left + r.width / 2 < row.right;
        const style: CSSProperties = onScreen
          ? {
              left: Math.min(Math.max(r!.left + r!.width / 2, 90), window.innerWidth - 90),
              top: r!.bottom + 4,
            }
          : { left: '50%', top: (board?.top ?? 60) + 8 + 44 * stacked++ };
        return (
          <div
            key={b.key}
            className={`dk-bubble${onScreen ? ' chip' : ' top'}`}
            style={style}
            data-testid="reaction"
          >
            <span aria-hidden>{b.emoji}</span> {onScreen ? b.text : `${b.name}: ${b.text}`}
          </div>
        );
      })}
    </div>,
    document.body,
  );
}
