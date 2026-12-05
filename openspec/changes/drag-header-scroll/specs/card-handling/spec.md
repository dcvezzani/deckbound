## ADDED Requirements

### Requirement: Drag edges cover the header
While dragging, the top edge that scrolls the board up SHALL cover the whole header, from its top line down to the board, with the Area map corners at its left and right ends. The top edge, the corners and the bottom edge SHALL be shown whether or not the players and areas are folded away.

#### Scenario: Reach a zone above with the header folded
- **WHEN** a player with the players and areas folded away drags a card from P2 and holds it over the table's title row
- **THEN** the board scrolls up until the finger moves away, and the card can be dropped on S1

#### Scenario: Area map with the header folded
- **WHEN** a player with the players and areas folded away drags a card and holds it at the left end of the header
- **THEN** the area map opens

#### Scenario: Scroll down with the header folded
- **WHEN** a player with the players and areas folded away drags a card and holds it near the bottom edge of a long area
- **THEN** the area scrolls down
