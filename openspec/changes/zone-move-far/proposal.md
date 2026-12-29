## Why

While editing an area, the arrows move a zone one place at a time. In a long area, taking a zone from the end to the start takes many taps, or three taps through More… and Move to…, and there is no quick way to get near a spot in the middle.

## What Changes

- Holding an arrow (or right-clicking it) opens a small menu: ← offers **Halfway to first** and **First**, → offers **Halfway to last** and **Last**. A tap still moves one place.
- This works on the arrows of a zone and on those of the zone selection bar, where the selected zones move together.
- Halfway goes half the remaining distance and always at least one place. The menu stays open after it, so it can be tapped again.
- **Move to…** also offers the two halfway moves.
- The page scrolls to keep the moved zone in view.

## Capabilities

### New Capabilities

### Modified Capabilities
- `table-areas`: moving zones to the first or last place, or halfway there, from the arrows.

## Impact

- `shared/src/visibility.ts`: a helper for the halfway index, next to `groupOrder`. No new action: `zonesMove` already takes an index.
- Client: `EditControls`, `ZoneSelBar` and `ZonesMoveSheet` in `client/src/deck/DeckTable.tsx`, a shared arrow button with its menu, and `deck.css`.
- Tests: unit tests for the halfway index, e2e on a phone.
