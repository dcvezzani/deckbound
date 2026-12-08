## ADDED Requirements

### Requirement: Log tags moves apart from plays
The Log panel SHALL mark each card move that does not come from the player's own hand, including moves from several zones at once, with a MOVED tag visibly quieter than the PLAYED tag, showing the number of cards when more than one. Moves SHALL NOT count toward a player's plays this turn. Took, passed and rearranged-hand entries and non-move actions SHALL carry no tag.

#### Scenario: Move from a table zone
- **WHEN** Dave moves a card from his P1 zone to his P3 zone
- **THEN** the entry carries a MOVED tag and no "this turn" count

#### Scenario: Several cards from the table
- **WHEN** Sam moves two cards from Table to Discard
- **THEN** the entry carries a MOVED ×2 tag

#### Scenario: A play stays a play
- **WHEN** Dave plays a card from his hand to his P6 zone after a turn change
- **THEN** the entry carries the PLAYED tag and "1 this turn", not MOVED

#### Scenario: Other actions
- **WHEN** a player rotates a card or takes a card from another player's hand
- **THEN** the entry carries no tag
