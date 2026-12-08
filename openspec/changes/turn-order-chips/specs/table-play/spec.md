## MODIFIED Requirements

### Requirement: Collapsible table header
A player SHALL be able to fold away the player chips and the area tabs with a button on the table's top line, and bring them back with the same button. The top line (back to the lobby, the table name, the mode, Undo and settings) SHALL stay, and so SHALL banners. Every player chip, the active player's included, SHALL fold away, so the board gets the most space. The choice SHALL be remembered on the player's device for that table and never shared.

#### Scenario: Fold away the header
- **WHEN** Dave taps Hide players and areas at a Solitaire table on a phone
- **THEN** the player chips and area tabs are gone, the top line with Back to lobby stays, and the board gains the space

#### Scenario: Turn-based table folded
- **WHEN** Dave folds away the header at a turn-based table and it is his turn
- **THEN** no player chips (his included, with Next) and no area tabs show until he taps Show players and areas

#### Scenario: Remembered
- **WHEN** Dave reloads the page after folding away the header
- **THEN** the player chips and area tabs stay folded away until he taps Show players and areas
