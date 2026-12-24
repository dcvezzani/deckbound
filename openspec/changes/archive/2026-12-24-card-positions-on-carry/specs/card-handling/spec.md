## MODIFIED Requirements

### Requirement: Card positions in free zones
The editor of a free zone SHALL be able to record its cards' current spots as its card positions and to clear them, each one undoable log entry. Positions SHALL stay when the cards leave. Each open position (no card on it) SHALL show as a faint outline while the zone's area is being edited, or while the player carries cards over that zone, and SHALL otherwise be hidden. Changing the zone away from Free SHALL drop its positions.

#### Scenario: Recording a pyramid
- **WHEN** Dave lays out 28 cards as a pyramid in Pyramid and chooses Use current spots as card positions
- **THEN** Pyramid has 28 card positions and the log says Dave set 28 card positions in Pyramid

#### Scenario: Outlines after clearing the cards
- **WHEN** Pyramid has card positions, its cards are moved back to the Stock, and Dave taps Edit
- **THEN** Pyramid shows a faint outline at each of its 28 positions

#### Scenario: Hidden during play
- **WHEN** Pyramid has 28 positions and 7 cards on them, and nobody is carrying cards over it
- **THEN** Dave sees the 7 cards and no outlines

#### Scenario: Shown while carrying
- **WHEN** Dave carries a card from the Stock over Pyramid
- **THEN** the 21 open positions show as outlines until he drops the card or carries it out of Pyramid

#### Scenario: Another zone
- **WHEN** Dave carries a card over the Discard pile
- **THEN** Pyramid shows no outlines
