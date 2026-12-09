## Why

Viewing another player's side puts their hand in a box at the top of the board, so the board starts differently on their side than on one's own (Sam's hand, then Table, versus Table straight away), and the two hands are far apart: moving cards between them means dragging from the bottom dock to the top of the board. Both hands belong together at the bottom, side by side.

## What Changes

- **Two-pane dock while viewing another player:** their hand on the left, one's own on the right, both at the bottom. On one's own side the dock is unchanged: one full-width "Your hand".
- **The board no longer shows another player's hand.** It shows the shared zones and that player's per-player zones, laid out as on one's own side.
- **Focus:** the viewed player's pane starts focused (about 70% of the width). Tapping a pane, or carrying a card over it, focuses it; the panes widen and narrow in place and never swap sides. The narrow pane overlaps its cards tightly, down to a stack with a count when very narrow.
- **Moving cards between hands:** releasing on either pane adds the cards at the end of that hand; holding over the narrow pane focuses it, and holding over the focused pane opens the lens to choose a position, as today. Selected cards move together. Chip drops still reach every player.
- **Header:** the viewed pane carries the player's name, count, Show/Hide and Back to your view; the reactions and collapse buttons sit at the dock's right end, and collapse folds the whole dock.
- **Spectators** see only the viewed player's pane, full width.

## Capabilities

### New Capabilities

### Modified Capabilities
- `player-views`: another player's hand moves from the board into the dock beside one's own, with focus and drops between the panes.

## Impact

- client/src/deck/DeckTable.tsx: `OtherHand` leaves the board; `HandDock` renders one or two panes with focus state, widths, drop targets and header buttons.
- client/src/deck/deck.css: dock panes, animated widths, the narrow pane's tight overlap and stack.
- Drag and drop hit-testing (client/src/deck/gestures.ts and friends): both panes are drop targets; carrying a card over a pane focuses it after a short hover.
- No server or protocol change: Show/Hide, presence and moves are as today.
- e2e tests that find another player's hand at the top of the board move to the dock.
