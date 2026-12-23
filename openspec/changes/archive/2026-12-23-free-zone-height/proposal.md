## Why

A free zone's height grows and shrinks with its lowest card, so laying out or clearing a pyramid shifts the rest of the board, and there is no way to give a zone room before cards are placed or to keep it a fixed size.

## What Changes

- While unlocked, a free zone shows a resize handle on its bottom edge (to players who can edit zones). Dragging it sets the zone's height, never less than what fits its cards; cards placed lower still grow the zone past it. Double-tapping the handle clears the set height (back to fit).
- A Lock height switch in the zone's settings (free zones only) freezes the zone at its current height (never cutting off cards; an empty zone at the minimum). While locked there is no handle, the zone doesn't grow or shrink, and drops, block drags, the arrow buttons and Align to Zone stop at the bottom edge.
- Resizing, locking and unlocking are each one undoable log entry.
- Setups record the height and the lock; the setup editor offers the Lock height switch; changing a zone away from Free drops both.

## Capabilities

### New Capabilities

### Modified Capabilities

- `card-handling`: free zones get a settable, lockable height.
- `table-setups`: setups carry a free zone's height and lock.

## Impact

- `shared/src/table.ts`: `Zone.h`, `Zone.lockH`; a `zoneHeight` action (undoable).
- `shared/src/reducer.ts`: `zoneHeight` handling and logs; `zoneUpdate` drops them off Free; `addZone`/`applySetup` pass them.
- `shared/src/setups.ts`: `SetupZone.h`, `lockH`; recorded and applied.
- `client/src/deck/DeckTable.tsx`: `FreeBody` height and handle; Lock height switch in the zone sheet.
- `client/src/deck/freeLayout.ts`, `client/src/deck/gestures.ts`: the bottom edge when locked.
- `client/src/pages/Setups.tsx`: Lock height switch.
- Unit and e2e tests.
