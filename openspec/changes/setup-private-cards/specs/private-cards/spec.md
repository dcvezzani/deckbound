## MODIFIED Requirements

### Requirement: Pulling private cards onto a table
A seated player SHALL be able to pull their private deck onto the table they are at, only when they choose to or when a setup that includes players' private cards is applied. The first time private cards are pulled in at a table without such a setup, the table SHALL gain a shared area named "Private"; each player's cards SHALL arrive in their own pile in it, named after them ("Dave's cards"), which is the deck's home. A player SHALL NOT pull in their private deck twice at one table.

#### Scenario: Dave pulls their cards in
- **WHEN** Dave chooses Pull in my private cards
- **THEN** the table gains the "Private" area with a pile "Dave's cards" holding their cards, and the log reads "Dave pulled in private cards (3 cards)"

#### Scenario: Not by default
- **WHEN** Dave joins a table
- **THEN** none of their private cards are on it until they pull them in

## ADDED Requirements

### Requirement: Private cards go to the setup's pile
When the table's applied setup includes players' private cards, a player's private cards SHALL arrive in their own copy of the setup's private pile, which SHALL be the deck's home, whether pulled in by applying the setup or later with "+ Private cards"; no other pile or area SHALL be made for them.

#### Scenario: Making cards later
- **WHEN** Jo, a guest without private cards, makes a card with "+ Private cards" at such a table
- **THEN** the card arrives in Jo's private pile in the Private area

### Requirement: Private cards and changing seats
A player SHALL NOT have their private cards pulled in twice at one table: returning to their seat SHALL find their cards where they were. When a different player takes a seat whose private pile still holds a departed player's private cards, those cards SHALL leave the table first. A guest's private cards SHALL leave the table when the guest is removed.

#### Scenario: Back to my seat
- **WHEN** Kim leaves and rejoins her seat at a table whose setup includes private cards
- **THEN** Kim's pile holds her private cards once, as before she left

#### Scenario: Someone else takes the seat
- **WHEN** Kim has left and Lee takes Kim's seat
- **THEN** Kim's private cards leave the table and Lee's pile holds Lee's private cards
