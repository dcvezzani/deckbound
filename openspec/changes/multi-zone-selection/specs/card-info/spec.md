## REMOVED Requirements

### Requirement: Full view uses the table's selection
**Reason**: Selections now span zones, so selecting in another zone no longer starts over.
**Migration**: Replaced by "Full view shares the table's selection", which adds cards from any zone.

## ADDED Requirements

### Requirement: Full view shares the table's selection
Selecting in full view SHALL change the same selection as tapping on the table: only cards the player may select, and a card from another zone SHALL be added to the selection rather than starting a new one. When full view closes, the selection toolbar SHALL show the selection.

#### Scenario: Close and act on the selection
- **WHEN** a player selects two cards of their hand in full view and closes it
- **THEN** the selection toolbar shows "2 selected" and those two cards are outlined in the hand

#### Scenario: Another zone adds
- **WHEN** a player with two cards of their hand selected opens a card of the Table spread in full view and presses Select
- **THEN** all three cards are selected, and full view shows "3 selected"
