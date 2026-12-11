## MODIFIED Requirements

### Requirement: Only the owner edits private cards
Only the owner SHALL be able to edit, clone or delete a private card, in the Decks area or from the card's full view at a table.

#### Scenario: Owner edits from full view
- **WHEN** Dave opens full view on their private card at a table
- **THEN** they see Edit card, which opens the card maker

#### Scenario: Others cannot edit
- **WHEN** Sam opens full view on Dave's private card
- **THEN** there is no Edit card, no Clone card and no Delete card

## ADDED Requirements

### Requirement: Delete a private card from the table
From full view at a table, the owner SHALL be able to delete their private card with Delete card. They SHALL be asked first, naming every table the card is on. Once confirmed, the card SHALL be removed from their private deck and from every table, and full view SHALL move to the next card in the zone, or close when none is left.

#### Scenario: Delete from full view
- **WHEN** Dave chooses Delete card on their "No touchie" card, which is out on Test 2 and Xxx, and confirms
- **THEN** the card is gone from their private deck and from both tables, and full view shows the next card in the zone

#### Scenario: Cancel the delete
- **WHEN** Dave chooses Delete card and cancels
- **THEN** the card stays in their deck and on every table
