## Why

With the header collapsed, the player chips (and the Next button joined to the active player's chip) are hidden, so the active player has to expand the header to end their turn, and nobody can see whose turn it is. The mode pill is the one turn control left on screen, and a tap on it only offers to switch modes, which is rarely wanted mid-game.

## What Changes

- With the header collapsed in turn-based mode, the mode pill becomes a turn button:
  - For the active player it reads **Next**; a tap ends their turn.
  - For everyone else it reads whose turn it is ("Sam's turn"); a tap shows a short "It's Sam's turn" note and does nothing else.
  - For everyone, pressing and holding it opens the switch sheet ("Switch to real-time?").
- Unchanged: with the header visible a tap on Turn-based / Real-time opens the switch sheet; in real-time mode the pill works as now, collapsed or not; spectators cannot use it. Changing whose turn it is (holding a chip, Make it their turn) still works with the header expanded, for any seated player.

## Capabilities

### New Capabilities

### Modified Capabilities
- `turn-modes`: the collapsed header's mode pill ends the turn or names whose turn it is; holding it switches modes.

## Impact

- `client/src/deck/DeckTable.tsx` (the header's mode pill), `client/src/deck/gestures.ts` (`HOLD_MS`), `client/src/deck/deck.css`.
- e2e: a phone test with two players.
