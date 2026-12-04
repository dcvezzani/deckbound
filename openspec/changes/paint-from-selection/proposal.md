# Proposal

## Why

In a big spread or hand, the cards next to a selected card show only thin strips, so starting a paint stroke on one of them is hard. The selected card is the easy target: it rests magnified after a scrub, and the player already has their finger on it. But a stroke that starts on a selected card currently deselects instead of selecting more.

## What Changes

- A paint stroke that starts on a selected card adds every card the finger passes over to the selection. **BREAKING**: it used to deselect.
- A stroke that starts on an unselected card in the selection's zone clears the selection and then only previews. **BREAKING**: it used to select.
- Deselecting one card stays a tap on it; Clear still clears everything.
- Paint off, scrubbing with nothing selected, and drags are unchanged.

## Capabilities

### New Capabilities

### Modified Capabilities
- `card-handling`: a stroke from a selected card paints more in; a stroke from an unselected card clears the selection.

## Impact

- `client/src/deck/gestures.ts` (`startScrub`).
- e2e: a paint-from-the-selected-card check in `e2e/deckbound-table.spec.ts`.
