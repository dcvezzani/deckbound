## MODIFIED Requirements

### Requirement: Only the owner edits private cards
Only the owner SHALL be able to edit or clone a private card, in the Decks area or from the card's full view at a table.

#### Scenario: Owner edits from full view
- **WHEN** Dave opens full view on their private card at a table
- **THEN** they see Edit card, which opens the card maker

#### Scenario: Others cannot edit
- **WHEN** Sam opens full view on Dave's private card
- **THEN** there is no Edit card and no Clone card

## ADDED Requirements

### Requirement: Clone a private card from the table
On the owner's own private card, full view SHALL offer Clone card, which opens the card maker filled with that card's design. Saving SHALL add a new private card, leave the original unchanged, and put the new card in the owner's private pile at the table. Closing the maker without saving SHALL create nothing.

#### Scenario: A variant
- **WHEN** Dave opens full view on their "No touchie" card, chooses Clone card, changes the text to "Yes touchie" and saves
- **THEN** Dave's private pile at the table holds both "No touchie" and "Yes touchie", and his private cards in Decks list both

#### Scenario: Changed their mind
- **WHEN** Dave chooses Clone card and closes the maker without saving
- **THEN** no new card is made
