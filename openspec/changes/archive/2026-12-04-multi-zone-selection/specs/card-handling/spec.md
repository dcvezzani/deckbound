## MODIFIED Requirements

### Requirement: Tap to select
Tapping a card in a spread, column, free zone, the player's own hand, or another player's hand shown on that player's side of the table SHALL toggle its selection. A selection MAY hold cards from several zones: tapping a card in another zone SHALL add it to the selection, and Clear SHALL empty it. Selected cards SHALL be highlighted. Tapping a pile SHALL open its actions instead (see table-play). Spectators SHALL NOT select cards.

#### Scenario: Select two cards
- **WHEN** a player taps two cards in their hand
- **THEN** both are highlighted and the toolbar reads "2 selected"

#### Scenario: Pick cards from another player's hand
- **WHEN** Alex, viewing Sam's side, taps two card backs in Sam's hand and pulls one up
- **THEN** both cards are carried and can be dropped anywhere

#### Scenario: Pick from several zones
- **WHEN** a player taps two cards in their hand, then a card in the Table spread
- **THEN** all three stay highlighted and the toolbar reads "3 selected in 2 zones"

### Requirement: Starting a drag
Pulling a card up out of a spread or hand (including out of a scrub), or moving a card in a pile, column or free zone, SHALL start a drag. When the card is part of the selection, every selected card SHALL be dragged, from every zone; otherwise only that card, or a pile's top card, and the selection SHALL stay. A drawn copy of the top dragged card SHALL follow the finger; when several are carried it SHALL show a count and the last carried card peeking behind it. Carried cards SHALL fade.

#### Scenario: Drag a selection
- **WHEN** a player has three cards selected and pulls one of them up
- **THEN** all three are carried and the drag shows 3

#### Scenario: Both ends of a carried run show
- **WHEN** a player pulls the Q out of a column holding K, Q, J and 10 (10 on top)
- **THEN** the drawn copy shows the 10 in front with the Q peeking up behind it, and a count of 3

#### Scenario: Gather from several zones
- **WHEN** a player has selected a card in each of columns P1, P2 and P3 and drags one of them onto the Foundation pile
- **THEN** all three cards move to Foundation in one move, and one Undo puts all three back

#### Scenario: Move one card without losing the picks
- **WHEN** a player with cards selected in two zones drags an unselected card to another zone
- **THEN** only that card moves and the selection is unchanged

## ADDED Requirements

### Requirement: Where gathered cards land
When cards from several zones are dropped together, they SHALL be placed grouped by source zone, in the order the player first selected from each zone, each group in its zone's order. Cards played out of a hand onto the table SHALL turn face up; the other cards SHALL keep their face.

#### Scenario: Grouped in picking order
- **WHEN** a player selects two cards of the Table spread, then one card of their hand, and drops them on an empty spread
- **THEN** the spread shows the two Table cards in their order followed by the hand card, face up
