## Why

A compact dice zone asks for enough width to show all its dice in one row. On a phone, seven dice don't fit beside two piles, so the zone drops to the next line, leaves the space beside the piles empty and pushes everything below it down.

## What Changes

- A compact dice zone with 4 to 9 dice sits beside its neighbor in the area's order when at least 3 dice fit there, and wraps its dice to the width it gets.
- With no neighbor to share the line with, it shows its dice in one row, as now, as far as they fit.
- Zones with 10 or more dice, and dice zones that are not compact, stay as they are.
- Start a new row still puts the zone on its own line.

There is no new setting, and the size of the dice doesn't change.

## Capabilities

### New Capabilities

### Modified Capabilities
- `dice`: compact dice zones use the free space beside other zones.
- `table-play`: compact dice zones may wrap to fill a line and don't join the close-together compact zones.

## Impact

- Client only: `client/src/deck/deck.css`, a class or dice count on the zone in `ZoneBox` (`client/src/deck/DeckTable.tsx`), and `zoneRuns` in `client/src/deck/store.ts`.
- Tests: e2e layout checks on a phone and on a wide screen.
