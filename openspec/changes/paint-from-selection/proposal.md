# Proposal

## Why

In a big spread or hand, the cards next to a selected card show only thin strips, so starting a paint stroke on one of them is hard. The selected card is the easy target: it rests magnified after a scrub, and the player already has their finger on it. But a stroke that starts on a selected card currently deselects instead of selecting more.

## What Changes

- A paint stroke always adds to the selection, wherever it starts, including on a card that is already selected. Pressing the selected card and sliding selects the cards the finger passes over.
- Deselecting stays one card at a time by tapping a selected card, or all at once with Clear. **BREAKING** for players used to erasing with a stroke that starts on a selected card.
- Paint off, scrubbing with nothing selected, and drags are unchanged.

## Capabilities

### New Capabilities

### Modified Capabilities
- `card-handling`: a paint stroke that starts on a selected card selects instead of deselecting.

## Impact

- `client/src/deck/gestures.ts` (`startScrub`).
- e2e: a paint-from-the-selected-card check in `e2e/deckbound-table.spec.ts`.
