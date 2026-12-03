# Proposal

## Why

Scrubbing a pile to view moves it onto a new row as it fans out, so the fan jumps away from the finger and the board reflows, unlike the drop lens, which floats over neighbouring zones under the finger. And while scrubbing to drop, the card under the finger is not shown large the way it is when scrubbing to view.

## What Changes

- A pile's fan opens floating over the neighbouring zones, under the finger, exactly where the drop lens would open; the board does not move. It stays open after lifting (as today) until a press elsewhere or Done.
- While choosing a drop spot in the lens, the card under the finger is shown large in the loupe at the top, as when scrubbing to view, and the lens magnifies the same way.

## Capabilities

### New Capabilities

(none)

### Modified Capabilities

- `card-handling`: "Looking through a pile" floats the fan; "Hold to open a lens" shows the card under the finger in the loupe.

## Impact

- `client/src/deck/DeckTable.tsx`, `client/src/deck/deck.css`: the pile fan becomes a floating layer positioned like the lens; the pile stays in place underneath.
- `client/src/deck/gestures.ts`: scrubbing targets the floating fan; the lens sets the loupe to the card under the finger.
- Tests: e2e checks that opening a fan does not move the zones below it, and that the loupe shows a card while a lens is open.
