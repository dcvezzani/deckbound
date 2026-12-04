## Why

When several cards are dragged, the drawn copy shows only the top card and a count. The player cannot see where the carried run or selection begins.

## What Changes

- While several cards are carried, the drawn copy keeps showing the top card, and the last carried card (the first in order, the bottom of the carried stack) peeks up behind it, so both ends of what is carried are visible.

## Capabilities

### Modified Capabilities
- `card-handling`: Starting a drag (what the drawn copy shows)

## Impact

- client/src/deck/DeckTable.tsx (Ghost), client/src/deck/deck.css; an e2e check.
