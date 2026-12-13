## ADDED Requirements

### Requirement: Private cards leave with a kicked player
When the host kicks a player and chooses to remove their private cards too, every card of that player's private deck SHALL leave the table, as when the host removes them, and the deck itself SHALL be unchanged.

#### Scenario: Kicked with their cards
- **WHEN** the host kicks Bill with "Also remove their private cards" on, while one of Bill's private cards is on the Table zone
- **THEN** that card and the rest of Bill's private cards leave the table
