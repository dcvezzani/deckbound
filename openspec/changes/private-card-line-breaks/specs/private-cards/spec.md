## ADDED Requirements

### Requirement: Private card text keeps line breaks
A private card's text SHALL keep the line breaks the player types, up to 4 lines, wherever the card is drawn (on the table, in the maker's preview, in full view and in Decks). It SHALL be sized to fit by its longest line and its number of lines. Where the text names the card (the log, the screen-reader label), a line break SHALL read as a space.

#### Scenario: Two lines
- **WHEN** Dave types "No", a line break and "touchie" and saves
- **THEN** the card, its preview and its full view show "No" above "touchie", larger than "No touchie" would be on one line, and the log names the card "No touchie"

#### Scenario: Too many lines
- **WHEN** Dave tries to type a fifth line
- **THEN** the maker keeps the text to 4 lines
