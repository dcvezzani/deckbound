## Why

Full view moves through cards with sideways drags, flicks and taps, but switching between Card and Details and closing need the small buttons at the top. Columns are the exception: they step up and down, so the same swipe means different things depending on the zone a card came from. Players want one set of gestures everywhere: sideways to move, up for Details, down to go back and then close.

## What Changes

- **Swipe up** in Card shows Details, and the choice is remembered as when pressing the buttons.
- **Swipe down** in Details goes back to Card, and in Card closes full view. While swiping down the card follows the finger and fades; letting go too early springs it back.
- **Columns step sideways** like every other zone: drags, flicks, the left and right thirds for taps, and the left and right arrow keys. **BREAKING** for muscle memory: up and down no longer step through a column.
- **Long Details text** still scrolls: swipe down goes back to Card only when it is scrolled to the top.
- **Keys:** ← and → step, ↑ shows Details, ↓ goes back to Card and then closes, Escape closes.

## Capabilities

### New Capabilities

### Modified Capabilities
- `card-info`: vertical swipes in full view; columns move sideways; selecting no longer mentions a column's middle band.

## Impact

- client/src/deck/CardInfo.tsx: one gesture path for every zone (drop the `vertical` axis), vertical swipe recognition with the Details scroll rule, the swipe-down follow and spring back, key handling.
- client/src/deck/deck.css: full view takes every touch gesture itself (`touch-action: none`), long Details scroll by drag; the `.vertical` rules go.
- Tests: unit tests for the swipe decision; e2e for swipe up, swipe down, a column stepping sideways, and long details scrolling.
