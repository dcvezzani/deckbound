## ADDED Requirements

### Requirement: Drag edges cover the header
While dragging, the top edge that scrolls the board up SHALL cover the header's top line and, when shown, the area tabs, with Area map corners at the left and right ends of each; the player chips SHALL stay drop targets. The top edge, the corners and the bottom edge SHALL be shown whether or not the players and areas are folded away.

#### Scenario: Reach a zone above with the header folded
- **WHEN** a player with the players and areas folded away drags a card from P2 and holds it over the middle of the table's title row
- **THEN** the board scrolls up until the finger moves away, and the card can be dropped on S1

#### Scenario: Area map with the header folded
- **WHEN** a player with the players and areas folded away drags a card and holds it at the left end of the header
- **THEN** the area map opens

#### Scenario: Scroll down with the header folded
- **WHEN** a player with the players and areas folded away drags a card and holds it near the bottom edge of a long area
- **THEN** the area scrolls down

#### Scenario: Chips stay drop targets
- **WHEN** a player with the players and areas shown drags a card onto another player's chip
- **THEN** that player gets the card
