## ADDED Requirements

### Requirement: Point out cards
A seated player with cards selected SHALL be able to point them out with a Point button in the selection bar. Every player who can see those cards SHALL see them pulse for about 3 seconds with a ring in the pointer's seat color and the pointer's name near the first card; face-down cards pulse as backs and their faces stay hidden. The selection SHALL stay as it was. Pointing SHALL NOT be saved or logged and SHALL be limited to once a second per player.

#### Scenario: Dave points at a card on Table
- **WHEN** Dave selects a card on Table and taps Point
- **THEN** Sam and Kim see that card pulse with a ring in Dave's color and "Dave" beside it, and the table log is unchanged

#### Scenario: Too fast
- **WHEN** Dave points twice within a second
- **THEN** only the first point is shown

### Requirement: Point out a zone
A seated player SHALL be able to point out a whole zone with Point out in the zone's menu: a pile's action sheet, or for other zones a small menu opened by tapping the zone's header outside Edit mode. Everyone who can see the zone SHALL see its border pulse in the pointer's color with their name.

#### Scenario: Look at Discard
- **WHEN** Dave opens Discard's action sheet and taps Point out
- **THEN** Sam sees Discard's border pulse in Dave's color with "Dave"

### Requirement: Pointing at things off screen
A player who cannot see a pointed card or zone SHALL see the tab of an area that shows it, or the chip of the player whose hand or side holds it, pulse with a short note naming the pointer. Pointing at cards in one's own hand SHALL pulse them, as card backs, only for players viewing that player's side; everyone else SHALL see the pointer's chip pulse.

#### Scenario: A card in another area
- **WHEN** Dave points at a card in the Public area while Sam views Main
- **THEN** Sam sees the Public tab pulse and "Dave points at a card in Public"

#### Scenario: A card in my hand
- **WHEN** Dave points at the third card of his hand while Sam views Dave's side and Kim views her own
- **THEN** Sam sees the third card back in Dave's hand pulse, and Kim sees Dave's chip pulse
