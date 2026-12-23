## Why

Several cards carried onto a pile land with the first carried card on top. From a hand, spread or column that is the leftmost card, so the card drawn on top of the fan (the rightmost) ends up at the bottom: gathering a hand of 7♠ … 8♦ onto a pile puts 7♠ on top. Sweeping up real cards keeps the card lying on top on top.

## What Changes

- When several cards land on a pile, the card that was drawn on top where it came from ends on top, and the rest follow in the same overlap order: from a hand, spread or column the last (rightmost or lowest) card first; from a free zone the frontmost first; from another pile the top card first (unchanged).
- Carrying cards from a pile into a hand, spread, column or free zone is unchanged (the old top card first, as dealt).

## Capabilities

### New Capabilities

### Modified Capabilities

- `table-play`: Moving cards defers to a new requirement, Stacking a group on a pile: what was on top stays on top.

## Impact

- `shared/src/reducer.ts` (`doMove`/`insert`): order the ids for a pile destination.
- Unit tests and an e2e test.
