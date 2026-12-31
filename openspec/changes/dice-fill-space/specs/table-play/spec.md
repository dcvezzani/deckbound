## MODIFIED Requirements

### Requirement: Zone layout
Each area SHALL lay its zones out in order, wrapping into rows; piles and columns SHALL take only the room they need, and other zones a full row, unless the zone's width is set to fit, half or full. A zone set to start a new row SHALL begin a new line. A compact zone SHALL draw its cards small and take only the room they need (compact dice MAY wrap to fill a line), and compact zones next to each other, other than dice that wrap this way, SHALL sit close together, so several fit side by side.

#### Scenario: Piles share a row
- **WHEN** an area holds Draw and Discard piles followed by a spread
- **THEN** the two piles sit side by side and the spread takes the next row

#### Scenario: Compact columns side by side
- **WHEN** an area holds seven compact columns on a phone
- **THEN** they sit side by side in one or two rows with small cards

#### Scenario: Seven columns on their own line
- **WHEN** an area holds Discard and Stock piles followed by seven compact columns P1 to P7, with P1 set to start a new row, on a 375 px wide phone
- **THEN** the two piles share the first line and all seven columns sit side by side on the next

#### Scenario: Half width
- **WHEN** two spreads are both set to half width
- **THEN** they sit side by side, each taking half the row
