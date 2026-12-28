## Why

Info's Leave table button sits at the left of the panel, with its hint squeezed beside it and wrapping, while the ring it opens appears in the middle of the screen. The button and its ring do not line up.

## What Changes

- Leave table is centred across the Info panel, so the ring opens straight above it.
- Its hint ("Hold and slide for Decks, Settings and markers") sits on its own centred line under the button.
- Tap to leave and press-and-slide are unchanged; a spectator's plain buttons are unchanged.

## Capabilities

### New Capabilities

### Modified Capabilities
- `table-play`: Info's Leave table and its hint are centred.

## Impact

- `client/src/deck/deck.css` (`.dk-info-actions`). No logic changes.
- e2e: `e2e/centred-info-dial.spec.ts` (the button now sits in the middle).
