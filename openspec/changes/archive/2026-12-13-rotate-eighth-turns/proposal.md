## Why

Cards can sit at any of eight 45° positions (the table stores and draws them), but the Deckbound table's Rotate always turns a quarter turn, so only four positions can be reached.

## What Changes

- Rotate turns the chosen cards 45° clockwise per tap, in the selection toolbar's More menu and in full view's ring of actions. Eight taps bring a card back upright; a quarter turn takes two taps.

## Capabilities

### New Capabilities

### Modified Capabilities

- `table-play`: Rotate in the selection toolbar turns 45°.
- `card-info`: Rotate in full view's ring turns 45°.

## Impact

- `client/src/deck/DeckTable.tsx` and `client/src/deck/CardInfo.tsx`: `rotate` with `by: 1` instead of `by: 2`.
- e2e tests that expect a quarter turn per tap.
- No server, reducer or drawing change: rotation is already stored, drawn and sized in 45° steps.
