## Why

In turn-based mode, a separate "Your turn / Next" bar sits under the player chips, taking a row of height on a phone. The chips are in seat order, so you can't see who plays next, especially when the turn wraps from the last seat to the first or after Reverse.

## What Changes

- In turn-based mode, the player chips are rotated into turn order: the current player's chip comes first (at the left edge), the next player's is to its right, and so on in the current direction. The row re-rotates and scrolls back to the start whenever the turn changes. It still scrolls sideways.
- The turn bar is removed. The current player's chip shows the turn: a gold ring and "turn" label for others' turns; when it is your turn, your chip is filled gold, labelled "your turn", with a Next button joined to its right end.
- Hiding players and areas (the ▴ button) hides every chip, the current player's and Next included, for the most table space (the turn bar used to stay; it no longer exists).
- Real-time mode keeps seat order with no turn chip.
- Unchanged: holding a chip opens the player menu (Make it X's turn, I'm done); cards can still be dropped on chips; the turn-start notification.

## Capabilities

### New Capabilities

### Modified Capabilities
- `turn-modes`: whose turn it is and Next move from the turn bar into the rotated chip row.
- `table-play`: the collapsible header no longer keeps a turn bar; all chips fold away.

## Impact

- client/src/deck/DeckTable.tsx (chip row ordering, Next, turn bar removal, header-hidden row), client/src/deck/deck.css.
- e2e tests that read the `turn-bar` test id.
- No server or protocol change: the order is derived from `seats`, `turn.active` and `turn.direction`, all already in the view.
