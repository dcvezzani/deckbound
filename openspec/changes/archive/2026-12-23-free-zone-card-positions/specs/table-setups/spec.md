## ADDED Requirements

### Requirement: Setups carry card positions
A setup SHALL record a free zone's card positions and its Snap to card positions switch, and applying it SHALL give the zone the same positions; cards dealt into it SHALL fill the positions in order first, then any saved spots, then fan out.

#### Scenario: An empty pyramid with positions
- **WHEN** the host saves a table whose empty Pyramid zone has 28 card positions and applies the setup elsewhere
- **THEN** that table's Pyramid is empty and shows the 28 position outlines

#### Scenario: Dealt onto positions
- **WHEN** a setup deals 28 cards into a zone with 28 card positions
- **THEN** each card lands on a position, in order
