## ADDED Requirements

### Requirement: Pick a colour from a card
The card maker SHALL offer "Pick from a card", which lets the player choose a deck, scrub through its cards that have images, and press on a card to take a colour for the colour block, with a magnifier showing the exact spot while pressing. The decks SHALL be the current table's decks first (when the maker is opened at a table), then the player's own decks and the built-in decks. Taking a colour SHALL set the colour block to it, turning the block on if it was off.

#### Scenario: Match a card's colour
- **WHEN** Dave opens Pick from a card, chooses a deck, scrubs to a card and lifts their finger on its red border
- **THEN** the maker's colour block turns that red and the preview shows it

#### Scenario: At a table
- **WHEN** Dave edits a private card from full view at a table
- **THEN** Pick from a card lists the table's decks first
