## MODIFIED Requirements

### Requirement: Moving cards
A player SHALL be able to move one card or a selection between zones, into a player's hand by dropping on their chip, and to a chosen position in a pile, spread, column or hand, or to a chosen spot in a free zone (see card-handling). A move SHALL keep the moved cards in their order, except onto a pile (see Stacking a group on a pile). Moving or drawing cards out of another player's hand or per-player zone SHALL happen at once, with no permission asked.

#### Scenario: Move to a chosen position
- **WHEN** a player drops a card into a spread between its second and third cards
- **THEN** the card becomes the spread's third card

#### Scenario: Take from another player's hand
- **WHEN** Alex drags a card out of Sam's hand onto the Table
- **THEN** the card is on the Table at once and Sam is not asked

## ADDED Requirements

### Requirement: Stacking a group on a pile
When several cards land on a pile, the card drawn on top where they came from SHALL end on top, the rest following in the same overlap order: a hand's, spread's or column's last card first, a free zone's frontmost first, a pile's top card first.

#### Scenario: Gathering a hand onto a pile
- **WHEN** Dave selects his whole hand, 7♠ on the left through A♦ and 8♦ on the right, and drops it on the Stock
- **THEN** the Stock's top card is 8♦, then A♦, and 7♠ is the lowest of the moved cards

#### Scenario: Pile to pile keeps its order
- **WHEN** a player moves the top three cards of one pile onto another pile
- **THEN** the card that was on top is on top of the other pile, with the other two under it in their order
