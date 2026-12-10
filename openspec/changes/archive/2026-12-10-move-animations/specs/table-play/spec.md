## ADDED Requirements

### Requirement: Watching other players' moves
When another player moves or deals cards, every player SHALL see each card slide from where it was to where it lands, with the mover's name in their color travelling with it, and the destination zone briefly outlined in that color. A batch SHALL finish within about a second. With reduced motion on, cards SHALL NOT slide; only the outline and name show.

#### Scenario: Sam plays onto Table
- **WHEN** Sam moves a card from Discard onto Table while Dave watches the same area
- **THEN** Dave sees the card slide from Discard to Table with "Sam" in Sam's color, and Table's border glows Sam's color

#### Scenario: A deal
- **WHEN** the host deals 20 cards
- **THEN** the cards fly out one after another and the deal finishes within about a second

### Requirement: Stand-ins for places off screen
A card moving to or from a place not on the player's screen SHALL fly from or to a stand-in: another player's hand is that player's chip, and a zone in another area is that area's tab. When no stand-in is visible, only the outline and name SHALL show at the visible end.

#### Scenario: Sam plays from his hand
- **WHEN** Sam plays a card from his hand onto Table
- **THEN** Dave sees the card fly from Sam's chip to Table

#### Scenario: A card goes to another area
- **WHEN** Sam moves a card from Table into a zone in the Public area while Dave views Main
- **THEN** Dave sees the card fly from Table to the Public tab

### Requirement: One's own moves
A player's own dragged cards SHALL NOT fly again after the drop. Their moves made without dragging (Move sheet, Draw, Deal, Take) SHALL slide the same way, without a name.

#### Scenario: Draw with the button
- **WHEN** Dave presses Draw on the draw pile
- **THEN** the card slides from the pile into his hand, with no name shown
