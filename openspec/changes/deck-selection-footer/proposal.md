## Why

In the deck editor the selection actions (Edit…, Remove, Select all, Clear) sit above the card list and scroll out of view, and cards can only be reordered one at a time with each row's ↑ ↓. Moving a group of cards (e.g. a set of Pirate ships) takes many taps. The table's zone selection bar already solves the same problem for zones.

## What Changes

- The "N selected" bar above the card list is replaced by a footer fixed to the bottom of the screen while any card is selected.
- The footer offers ↑ ↓ (move the selected cards together one step; a scattered selection is first gathered), Move to… (To the top, To the bottom, Before a chosen card), Duplicate, Edit…, Remove, Select all and Clear.
- When the footer does not fit on one line (a phone), Move to…, Duplicate, Remove and Select all go into More….
- Each row's own ↑ ↓ and duplicate buttons stay. All of it changes only the draft.

## Capabilities

### New Capabilities

### Modified Capabilities
- `deck-library`: a selection footer in the deck editor, with moving and duplicating several cards.

## Impact

- `client/src/pages/DeckEditor.tsx` (the footer replaces the selection bar; Move to… and More… sheets), `client/src/lib/deckOrder.ts` (new: move and duplicate helpers), `client/src/styles.css` (footer).
- `groupOrder` from `@vct/shared` is reused for the order.
- Tests: unit tests for the helpers; e2e `bulk-card-edit.spec.ts` (finds the bar by its label) and a new footer spec on a phone and a desktop.
