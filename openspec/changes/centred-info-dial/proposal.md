## Why

Info's ring (press Leave table and slide) opens above Leave table, which sits at the left of the panel, so the ring sits off to the left, unlike full view's card ring, which opens from the centred Select button. Pushed against the edge, the ring's background disc is cut off: the screen margin (36 px) is smaller than the disc's reach beyond the actions (44 px).

## What Changes

- Info's ring opens centred across the screen, still raised clear above the button and the finger.
- Every press-and-slide ring (Info's and full view's) keeps its whole background disc on screen.
- Tap to leave and press-and-slide for Decks, Settings and Show/Hide markers are unchanged.

## Capabilities

### New Capabilities

### Modified Capabilities
- `table-play`: Info's ring opens in the middle of the screen.
- `card-info`: action rings stay whole on screen.

## Impact

- `client/src/deck/dial.ts` (`ringCentre`: a centred option; a margin that covers the disc), `client/src/deck/CardDial.tsx` (`Dial` gains `centred`), `client/src/deck/DeckTable.tsx` (Info's `Dial` passes it).
- Tests: `client/src/deck/dial.test.ts`, an e2e check on a phone.
