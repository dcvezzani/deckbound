## Why

Saving a free zone's Edit sheet (for Lock height, Snap, Width or a rename) moves every card in it to one spot. The sheet always sends the zone's kind, and the reducer treats any kind it receives as a change of kind, clearing every card's spot; cards without a spot are drawn at the default spot.

## What Changes

- Card spots are cleared only when a zone's kind actually changes (for example Free to Spread). Saving the sheet with the same kind leaves every card where it is.
- Lock height's behaviour is unchanged: the zone keeps its height, drops stop at the bottom edge, and the handle is hidden; cards already in the zone never move.

## Capabilities

### New Capabilities

### Modified Capabilities

- `card-handling`: saving a zone's settings keeps its cards in place.

## Impact

- `shared/src/reducer.ts` (`zoneUpdate`): compare the layout before resetting.
- A unit test and an e2e test.
