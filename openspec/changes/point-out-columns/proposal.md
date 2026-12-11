## Why

Point out reaches a zone through the small menu its header opens, but columns drawn overlapping (P1–P7 in a player's block) give their headers to the column gestures: a tap or slide along them brings a column to the front. So those zones can't be pointed out at all.

## What Changes

- **A second tap opens the menu:** tapping the header of the column already in front of an overlapped group opens the same small menu other zones have, with Point out. The first tap still brings a column to the front, and sliding along the headers still scrubs them.
- The menu closes on a press outside it, as for other zones; not offered in Edit mode or to spectators, as today.

## Capabilities

### New Capabilities

(none)

### Modified Capabilities

- `table-play`: overlapped columns can be pointed out by tapping the front column's header.

## Impact

- client/src/deck/gestures.ts: a tap (no slide) on the header of the column that is already `ogFront` opens its zone menu instead of re-raising it.
- client/src/deck/store.ts: `ogMenu: zoneId | null`.
- client/src/deck/DeckTable.tsx: OverlapGroup renders ZoneMenu under the front column's header when `ogMenu` names it.
- Tests: e2e (phone) tapping P3's header twice and pointing it out, another player seeing the pulse.
