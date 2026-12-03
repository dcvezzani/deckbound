# Spec Delta

## MODIFIED Requirements

### Requirement: Moving cards
A player SHALL be able to move one card or a selection between zones, into a player's hand by dropping on their chip, and to a chosen position in a pile, spread, column or hand, or to a chosen spot in a free zone (see card-handling). A move SHALL keep the moved cards in their order. Moving or drawing cards out of another player's hand or per-player zone SHALL happen at once, with no permission asked.

#### Scenario: Move to a chosen position
- **WHEN** a player drops a card into a spread between its second and third cards
- **THEN** the card becomes the spread's third card

#### Scenario: Take from another player's hand
- **WHEN** Alex drags a card out of Sam's hand onto the Table
- **THEN** the card is on the Table at once and Sam is not asked

## ADDED Requirements

### Requirement: Taking is visible to everyone
Taking cards out of another player's hand or per-player zone SHALL be recorded in the table log without naming any card the other players cannot see, and the player taken from SHALL get a notice naming who took how many cards. The player taking SHALL NOT be able to flip, rotate, reverse or shuffle cards while they are still in another player's hand or per-player zone.

#### Scenario: The owner is told
- **WHEN** Alex takes one face-down card from Sam's hand into his own hand
- **THEN** the log reads that Alex took a card from Sam's hand, Sam sees a notice saying so, and no card is named to Kim

#### Scenario: Rearranging another player's cards is refused
- **WHEN** Alex tries to flip a card that is in Sam's hand
- **THEN** the flip is refused and the card is unchanged
