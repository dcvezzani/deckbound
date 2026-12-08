## Context

Room chat (`table:<id>` channel) is posted through `chat.send` → `ChatService.post` (server/src/chat.ts), which checks channel access, the host's room mute and a 5-per-5-seconds throttle, stores the message and broadcasts it, skipping players who personally muted the sender. The player's hand is `HandDock` (client/src/deck/DeckTable.tsx): a header (`.dk-zh`: title, count, watchers, Back to your view, fold chevron) that stays visible when the hand is folded to its bar. Spectators have no hand. On a shared phone the connection acts as whoever the phone is switched to.

## Goals / Non-Goals

**Goals:** two taps to react, out of the way the rest of the time; everyone sees it; mutes apply.

**Non-Goals:** custom or per-table reaction sets; free-text reactions; animated stickers; reactions in lobby chat.

## Decisions

- **Fixed list in shared.** `REACTIONS: { id, emoji, text }[]` in shared/src/protocol.ts (ids like `won`, `gg`, `wow`, `badluck`, `nice`, `haha`, `oops`, `close`, `yourturn`, `onesec`, `thanks`, `rematch`). The client sends only the id.
- **Transport: room chat.** New client message `chat.react { rid, tableId, reaction }`. The server checks the sender is seated at that table (not a spectator), throttles to one per second per player (on top of chat's limit), then calls `post` with text `"<emoji> <text>"` and marks the broadcast message `reaction: id`. Personal mutes, the host's room mute, history and unread counts come from chat for free. History rows have no reaction flag (no column), so old reactions read as ordinary chat lines; bubbles are only for live messages.
- **Button.** A `.dk-mini` ☺ button in `.dk-zh` before the chevron, `aria-label="React"`, `aria-expanded`. Hidden while a drag is in progress. It stays while viewing another player's side: an icon fits beside "Back to your view".
- **Tray.** A small popover anchored above the hand header, three columns of emoji + text buttons, `role="menu"`; tap sends and closes; outside press, Escape, or starting a drag closes it. It sits above the dock over the board, not inside the board's scroll.
- **Bubbles.** The client listens for live `chat.msg` with `reaction` on the current table's channel and pushes `{ playerId, emoji, text, at }` into a short-lived list (3 s). Each bubble is positioned under the sender's chip (`[data-chip]` for their seat, measured once); when the chip row is hidden or the chip is off-screen, it shows in a stack at the top of the board with the sender's name. Your own reaction shows too.
- **Reduced motion.** The rise animation is dropped under `prefers-reduced-motion`; the bubble just appears and fades.

## Risks / Trade-offs

- The tray covers part of the board briefly; it closes on any tap.
- Chat history shows reactions as plain lines, not styled; acceptable for a first version.
