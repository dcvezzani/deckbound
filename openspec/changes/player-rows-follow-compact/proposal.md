## Why

In player rows (an area showing per-player zones By player), every zone is forced compact and squeezed into a column about 42 px wide, whatever its Kind. A spread with two cards shows one card with the other hidden behind it, and the header draws the count over the name ("Chara2cter").

## What Changes

- **BREAKING (look):** player rows follow each zone's own Compact setting. A compact zone stays small and narrow as today; any other zone is drawn at full size, a spread laying its cards out across the row, wrapping as the area does. Zones not marked Compact in existing tables and setups get bigger in player rows; ticking Compact keeps them small.
- The zone header in a player row keeps the name and count apart.

## Capabilities

### New Capabilities

### Modified Capabilities

- `table-areas`: player rows draw each zone by its own Kind and Compact setting.

## Impact

- `client/src/deck/DeckTable.tsx`: `PlayersBlock` stops forcing compact; overlapped runs keep their behaviour.
- `client/src/deck/deck.css`: the player-row zone grid becomes a wrapping flex row; compact zones keep their narrow columns; header name and count.
- e2e tests and fixtures with P1–P7 player rows mark those zones Compact.
