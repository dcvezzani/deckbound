## MODIFIED Requirements

### Requirement: Scrubbing a column
Sliding a finger up or down along a column SHALL preview its cards in the loupe and, once a card in the column is selected, paint the selection, as scrubbing does along a row. A press SHALL scrub only when its first movement is clearly up or down; a slanting first movement SHALL start a drag from the pressed card. Pulling sideways out of a scrub SHALL drag from the card scrubbed to before the finger left the column's line.

#### Scenario: Select three cards in a column
- **WHEN** a player taps one card in a column and slides down across the next two
- **THEN** three cards are selected

#### Scenario: A slanting pull carries the run
- **WHEN** a column holds K, Q, J and 10 (10 on top) and a player presses the Q and pulls down and sideways in one slanting movement onto a zone below
- **THEN** Q, J and 10 move together

#### Scenario: Scrub, then pull
- **WHEN** a player slides straight down a column from its second card to its third and then pulls sideways
- **THEN** the drag carries the third card and the cards on top of it
