## ADDED Requirements

### Requirement: Cards keep their turn everywhere
A card turned on the table SHALL be drawn with that turn wherever the table session shows it: its zone, a hand, the lens, a pile's fan, the drag ghost, the loupe and full view. Where the turn makes the card wider than its box (a quarter or eighth turn), the loupe and full view SHALL scale it down to fit rather than crop it.

#### Scenario: Scrub an upside-down card
- **WHEN** a player scrubs along a column whose card is turned upside down
- **THEN** the loupe shows that card upside down

#### Scenario: A sideways card in the loupe
- **WHEN** a player scrubs a card turned a quarter turn
- **THEN** the loupe shows it sideways, whole, within the loupe's box
