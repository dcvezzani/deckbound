## Why

Players have no quick way to react during a game ("Good game", "Wow! Great play", "Terrible luck"). Typing in room chat means opening a drawer and a keyboard mid-play. Reactions should be one or two taps away, yet stay out of the way of the table.

## What Changes

- A ☺ button in the player's own hand header (left of the fold chevron), present whether the hand is open or folded to its bar, hidden while carrying cards. Spectators (no hand) have none.
- It opens a small tray upward over the bottom of the board with twelve preset reactions, each an emoji and short text: I won!, Good game, Wow! Great play, Terrible luck, Nice, Haha, Oops, Close one!, Your turn!, One sec…, Thanks, Rematch?. One tap sends and closes it; a tap elsewhere closes it.
- Everyone at the table sees a bubble rise from the sender's player chip for about 3 seconds (at the top of the screen when chips are folded away), and the reaction appears as a line in room chat ("Sam: 😮 Wow! Great play").
- Mutes apply: a personally muted player's reactions are not shown; a player the host muted in room chat cannot react. At most one reaction per second per player, within room chat's existing limits.
- Notes and Info are unchanged (no footer change).

## Capabilities

### New Capabilities

### Modified Capabilities
- `chat`: room chat gains preset reactions sent from the hand header and shown as bubbles.

## Impact

- shared/src/protocol.ts: the reaction list, a `chat.react` client message, `reaction?` on `ChatMessage`.
- server/src/hub.ts, server/src/chat.ts: validate and post a reaction as a room-chat message (seated players only, 1 per second).
- client: hand header button and tray (client/src/deck/DeckTable.tsx), bubbles over the chips or the top of the screen, styles (deck.css).
