## MODIFIED Requirements

### Requirement: Reaching other areas while dragging
While dragging, the area tabs SHALL be targets: holding over an area tab SHALL show that area, where the drag continues and can open and drop on its zones as usual, and holding over the Map tab SHALL open the area map full-screen, where holding over an area SHALL show that area in the same way. The hovered tab SHALL be highlighted. Holding over the tab of the area already shown SHALL do nothing. After the drop the player SHALL stay in the area they reached.

#### Scenario: Move a card to another area
- **WHEN** a player drags a card from Main, holds over the Characters tab and releases over Heroes
- **THEN** the card is in Heroes in the Characters area, and the player sees Characters

#### Scenario: Through the map
- **WHEN** a player drags a card, holds over the Map tab, holds over Characters in the map and releases over Heroes
- **THEN** the card is in Heroes in the Characters area

### Requirement: Scrolling while dragging
While dragging, holding near the top edge of the table (outside the area tabs and any Area map corner) or its bottom edge SHALL scroll a long area up or down.

#### Scenario: Reach a zone below the screen
- **WHEN** a player drags a card and holds it near the bottom edge
- **THEN** the area scrolls down until the finger moves away

### Requirement: Drag edges cover the header
While dragging, the top edge that scrolls the board up SHALL cover the header's top line and, when shown, the tab row outside the tabs; the player chips SHALL stay drop targets. No Area map corners SHALL show while the area tabs are shown. With the players and areas folded away, one Area map corner SHALL show at the right end of the header line. The top edge and the bottom edge SHALL be shown whether or not the players and areas are folded away.

#### Scenario: Reach a zone above with the header folded
- **WHEN** a player with the players and areas folded away drags a card from P2 and holds it over the middle of the table's title row
- **THEN** the board scrolls up until the finger moves away, and the card can be dropped on S1

#### Scenario: Area map with the header folded
- **WHEN** a player with the players and areas folded away drags a card and holds it at the right end of the header
- **THEN** the area map opens

#### Scenario: No corners over the controls
- **WHEN** a player with the players and areas shown drags a card
- **THEN** no Area map labels cover the back button, the settings button or the tabs

#### Scenario: Scroll down with the header folded
- **WHEN** a player with the players and areas folded away drags a card and holds it near the bottom edge of a long area
- **THEN** the area scrolls down

#### Scenario: Chips stay drop targets
- **WHEN** a player with the players and areas shown drags a card onto another player's chip
- **THEN** that player gets the card
