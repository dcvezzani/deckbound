## ADDED Requirements

### Requirement: The dragged card is see-through over a free zone
While the finger is over a free zone, the dragged card, with any card peeking behind it and the count of carried cards, SHALL be drawn see-through (about half opacity) without its shadow, so the cards and the landing outline beneath show through. Over anything else it SHALL be drawn solid.

#### Scenario: Placing in a pyramid
- **WHEN** Dave carries a card over Pyramid, a free zone
- **THEN** the carried card is see-through and the cards and dashed outline under it show

#### Scenario: Solid elsewhere
- **WHEN** Dave carries the card on from Pyramid over the Discard pile
- **THEN** the carried card is drawn solid with its shadow again
