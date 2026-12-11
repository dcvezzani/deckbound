## MODIFIED Requirements

### Requirement: Pick a colour from a card
The card maker SHALL offer "Pick from a card", which lets the player choose a deck, scrub through its cards that have images, and press on a card to take a colour for the colour block, with a magnifier showing the exact spot while pressing. The decks SHALL be the current table's decks first (when the maker is opened at a table), then the player's own decks and the built-in decks. Taking a colour SHALL set the colour block to it, turning the block on if it was off.

#### Scenario: Match a card's colour
- **WHEN** Dave opens Pick from a card, chooses a deck, scrubs to a card and lifts their finger on its red border
- **THEN** the maker's colour block turns that red and the preview shows it

#### Scenario: At a table
- **WHEN** Dave edits a private card from full view at a table
- **THEN** Pick from a card lists the table's zones first, then the table's decks

## ADDED Requirements

### Requirement: Pick a colour from a card on the table
When the card maker is opened at a table, Pick from a card SHALL list, before the decks, one entry per zone holding cards with images whose faces the player can see, and choosing one SHALL scrub through just those cards. Cards the player cannot see the face of SHALL NOT be offered.

#### Scenario: A card on the Table
- **WHEN** a card with an image lies face up on the Table and Dave opens Pick from a card from full view
- **THEN** "Table" is listed under On the table, and choosing it shows that card to sample

#### Scenario: Hidden cards stay hidden
- **WHEN** the Draw pile is face down and Sam holds cards in his hand
- **THEN** Dave's list offers neither Draw nor Sam's hand
