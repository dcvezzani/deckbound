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
With Snap to card positions on (the default for a zone with positions), a carried card whose landing spot comes within about a third of a card of an open position SHALL land exactly on it, the landing outline showing it before the drop; several carried cards SHALL take the nearest open positions in turn. With no open position near, the zone's Snap setting SHALL apply.

#### Scenario: Landing on a position
- **WHEN** Dave carries a card over Pyramid and its landing spot comes near the top open position
- **THEN** the landing outline jumps to that position and the card lands exactly there

#### Scenario: Filled positions are skipped
- **WHEN** the top position holds a card and Dave carries another card near it
- **THEN** the card does not snap to the filled position

#### Scenario: Switched off
- **WHEN** Snap to card positions is off for Pyramid
- **THEN** carried cards land by the zone's Snap setting, ignoring the positions
