## Why

The card a player drags is drawn solid with a drop shadow, so over a free zone it hides the cards under it and the dashed landing outline, which makes exact placement hard (e.g. building a pyramid).

## What Changes

- While the finger is over a free zone, the dragged card (with the peeking card and count badge when several are carried) is drawn at about 45% opacity without its shadow, so the cards and the landing outline show through.
- Everywhere else it stays solid with its shadow, still showing how it will land.
- It switches back the moment the finger leaves the free zone, with a quick fade (none with reduced motion).

## Capabilities

### New Capabilities

### Modified Capabilities

- `card-handling`: the dragged card is see-through over a free zone.

## Impact

- `client/src/deck/DeckTable.tsx` (`Ghost`): a class when the hovered zone is a free zone.
- `client/src/deck/deck.css`: the faded ghost style.
- A new e2e test.
