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

#### Scenario: Sitting down later
- **WHEN** Kim sits down after such a setup was applied and taps "+ Private cards"
- **THEN** Kim's cards arrive in Kim's private pile in the Private area
