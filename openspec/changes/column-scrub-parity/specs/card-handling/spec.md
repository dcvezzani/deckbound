## ADDED Requirements

### Requirement: Columns rest and follow full view like rows
After scrubbing a column, the column SHALL stay exactly as it was just before the finger lifted: the last card scrubbed and its neighbours stay magnified and in place until a press outside the column. When full view shows a card of a column, the column SHALL rest on that card in the same way, so leaving full view finds the column resting on the last card shown.

#### Scenario: A column at rest as on release
- **WHEN** a player slides down a 10-card column and lifts on the sixth card
- **THEN** the sixth card and its neighbours keep the magnification they had just before the finger lifted

#### Scenario: Leave full view on a column card
- **WHEN** a player opens the second card of a column in full view, moves to the fourth card and closes full view
- **THEN** the column rests on its fourth card, magnified as after a scrub

#### Scenario: A press elsewhere clears it
- **WHEN** a player presses outside a resting column
- **THEN** the column's cards return to normal size
