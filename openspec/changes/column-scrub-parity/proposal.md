# Proposal

## Why

Columns scrub and magnify while the finger is down, but they lag behind piles and spreads everywhere else: the magnification vanishes when the finger lifts, and full view does not keep a column in step with the card it shows. Players expect every zone that shows a run of cards to behave the same way.

## What Changes

- After scrubbing a column, it rests exactly as it was just before the finger lifted: the last card scrubbed stays in focus and magnified with its neighbours, in place, until a press outside the column. This matches spreads, hands and pile fans.
- Full view opened on a column card keeps the column in step: as full view moves through the column's cards (top to bottom), the column rests on the card shown, and leaving full view finds it resting there.
- Magnified column cards never show through full view, sheets or the loupe. Rows and columns already isolate their stacking.
- Nothing changes in how a column scrubs while the finger is down, how a run is pulled sideways, or how a column looks at rest without a focus.

## Capabilities

### New Capabilities

### Modified Capabilities
- `card-handling`: columns rest on the last card scrubbed and follow full view, like rows.

## Impact

- `client/src/deck/gestures.ts`: `focusOnLift` no longer skips columns; `refreshFocus` and `focusCard` measure along a column's vertical axis.
- `client/src/deck/DeckTable.tsx`: the column view re-applies a resting focus after it re-renders, as `CardRowView` does.
- e2e: a column scenario in `e2e/deckbound-table.spec.ts`.
- Depends on the behaviours added by `full-view-scrubbing` (full view drives the table's focus). Apply after that change, or archive it first.
