## ADDED Requirements

### Requirement: Dropping in place
A column, spread or hand SHALL use In place or Lens dropping: its Drop spot setting, or with Default the player's own default on their device (In place or Lens). Piles SHALL always use the lens. In place, holding about half a second over the zone with cards besides the carried ones SHALL show a caret in the zone itself at its default drop spot, then follow the finger, with nearby cards magnified and the card at the caret large. Releasing SHALL drop the cards at the caret.

#### Scenario: Drop into the middle of a column
- **WHEN** a player whose default is In place holds a dragged card over P4 until the caret appears, slides up between its second and third cards and releases
- **THEN** the card becomes the third card of P4, and no lens opened

#### Scenario: Release at once after the hold
- **WHEN** a player holds a dragged card over a spread set to In place until the caret appears and releases without moving
- **THEN** the card becomes the last card of the spread

#### Scenario: Piles keep the lens
- **WHEN** a player whose default is In place holds a dragged card over the Stock pile
- **THEN** the pile's lens opens as before

#### Scenario: The zone setting wins
- **WHEN** a player whose default is In place holds a dragged card over a column whose Drop spot is Lens
- **THEN** the column's lens opens

#### Scenario: Overlapped and collapsed
- **WHEN** a player holds a dragged card in place over an overlapped column, and later over their collapsed hand
- **THEN** the column rises above its neighbours while its caret shows, and the hand opens and shows its caret along the row
