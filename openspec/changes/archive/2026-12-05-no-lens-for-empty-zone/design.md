## Context

`openTarget` (client/src/deck/gestures.ts) opens a lens for any pile, spread, column or hand after the hold, whatever it holds. The lens computes `rest`, the zone's cards that are not being carried; with `rest = 0` it has one spot.

## Decisions

- **Open only when `rest > 0`.** Counting the cards not being carried also covers dragging a zone's only card back over its own zone. Otherwise the hold still vibrates, as for a seat, so a pause is acknowledged.
- **Nothing else changes.** The highlight comes from the hover key, and the drop without a lens already lands at the end (or on top), which for an empty zone is its first card.

## Risks

- None for zones with cards. A zone that empties while hovered (another player takes its last card) simply does not open a lens.
