## Why

The selection toolbar's More… menu closes after each action, so turning a card twice, or flipping it and back, means opening the menu again each time. Flip also clears the selection, even when nothing about the cards changed.

## What Changes

- **The menu stays open:** after Flip, Rotate or Reverse, More… stays open until the player presses outside it or presses Escape (as Paint already does), so an action can be repeated on the same cards.
- **The selection survives:** Flip, Rotate and Reverse keep the selected cards selected. When a card becomes hidden from the player (turned face down on a shared zone), it gets a fresh handle as today; the server now tells the player who acted which fresh handles their cards got, so their selection follows. Other players learn nothing new.
- **Full view follows the same way:** after a ring action, full view follows the card by its new handle instead of by its place in the zone.

## Capabilities

### New Capabilities

(none)

### Modified Capabilities

- `table-play`: the More menu stays open after an action; selected cards stay selected through Flip, Rotate and Reverse.

## Impact

- server/src/projection.ts: a per-recipient `renamed` map (old handle to new) in the acting player's patch, for Flip, Rotate and Reverse only.
- server/src/tables.ts: pass the action type and actor to the projection.
- shared/src/protocol.ts: `TablePatch.renamed`.
- client/src/store/table.ts (or the deck store): apply `renamed` to the selection.
- client/src/deck/DeckTable.tsx: SelMore stays open after acting; Flip no longer clears the selection.
- client/src/deck/CardInfo.tsx: full view follows `renamed` (the place-following fallback goes).
- Tests: unit tests for the projection (only the actor, only those actions, never for shuffles); e2e for repeated Rotate and Flip and back with the menu open.
