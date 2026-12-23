## ADDED Requirements

### Requirement: Card positions in free zones
The editor of a free zone SHALL be able to record its cards' current spots as its card positions and to clear them, each one undoable log entry. Positions SHALL stay when the cards leave. Each open position (no card on it) SHALL show as a faint outline. Changing the zone away from Free SHALL drop its positions.

#### Scenario: Recording a pyramid
- **WHEN** Dave lays out 28 cards as a pyramid in Pyramid and chooses Use current spots as card positions
- **THEN** Pyramid has 28 card positions and the log says Dave set 28 card positions in Pyramid

#### Scenario: Outlines after clearing the cards
- **WHEN** Pyramid has card positions and its cards are moved back to the Stock
- **THEN** Pyramid shows a faint outline at each of its 28 positions

### Requirement: Snapping to card positions
With Snap to card positions on (the default for a zone with positions), a carried card whose landing spot comes within about a third of a card of a position SHALL land exactly on it, even on a card already there, the landing outline showing it first. Carried cards SHALL go one to a position: the lead to the nearest, each next card to the next position in the recorded order, the rest fanning out from the last. With no position near, the zone's Snap SHALL apply.

#### Scenario: Landing on a position
- **WHEN** Dave carries a card over Pyramid and its landing spot comes near the top position
- **THEN** the landing outline jumps to that position and the card lands exactly there

#### Scenario: Stacking on a position
- **WHEN** the top position holds a card and Dave carries one more card near it
- **THEN** the card lands exactly on that position, on top of the card already there

#### Scenario: A group fills positions in order
- **WHEN** Dave carries three cards and drops them near the second position
- **THEN** one card lands on each of the second, third and fourth positions, in the recorded order

#### Scenario: More cards than positions
- **WHEN** Dave drops five cards near the second-to-last position
- **THEN** one card lands on each of the last two positions and the other three fan out from the last

#### Scenario: Switched off
- **WHEN** Snap to card positions is off for Pyramid
- **THEN** carried cards land by the zone's Snap setting, ignoring the positions
