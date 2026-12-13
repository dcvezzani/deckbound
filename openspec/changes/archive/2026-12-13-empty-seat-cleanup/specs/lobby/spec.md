## ADDED Requirements

### Requirement: Clearing an empty seat
The host SHALL be able to clear an empty seat that still holds cards, from Table settings or from the "left with cards" notice: every card in the seat, in its hand and its copies of per-player zones, SHALL go face down to a pile the host chooses, and the clear SHALL be logged. With open seating, the cleared seat SHALL be removed.

#### Scenario: Clear Bill's seat
- **WHEN** Bill has left and his seat holds a card in Characters › P1, and the host clears Bill's seat to the Draw pile
- **THEN** the card is in the Draw pile, the seat holds nothing, and the log reads "Alex cleared Bill's seat to Draw pile"

### Requirement: Lowering the seat count
Lowering the seat count SHALL remove empty seats that hold no cards in any of their zones. When that is not enough, it SHALL be refused, naming a seat and a zone that still hold cards.

#### Scenario: A seat still holds cards
- **WHEN** the only empty seat is Bill's and it holds a card in Characters › P1, and the host lowers the seat count
- **THEN** the change is refused with "Bill's seat still holds cards in Characters › P1"

### Requirement: Kicking can remove private cards
When the host kicks a player who has private cards on the table, the host SHALL be offered "Also remove their private cards", on by default; with it, the player's private cards SHALL leave the table with them.

#### Scenario: Kick with private cards
- **WHEN** the host kicks Bill and keeps "Also remove their private cards" on
- **THEN** Bill is removed and all of his private cards leave the table
