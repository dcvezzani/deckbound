# Spec Delta

## MODIFIED Requirements

### Requirement: Zone layout
Each area SHALL lay its zones out in order, wrapping into rows; piles and columns SHALL take only the room they need, and other zones a full row, unless the zone's width is set to fit, half or full. A zone MAY start a new row. A compact zone SHALL draw its cards small and take only the room they need, so several fit side by side.

#### Scenario: Piles share a row
- **WHEN** an area holds Draw and Discard piles followed by a spread
- **THEN** the two piles sit side by side and the spread takes the next row

#### Scenario: Compact columns side by side
- **WHEN** an area holds seven compact columns on a phone
- **THEN** they sit side by side in one or two rows with small cards
