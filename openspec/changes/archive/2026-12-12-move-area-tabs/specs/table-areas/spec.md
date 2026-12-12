## MODIFIED Requirements

### Requirement: Managing areas
Any seated player SHALL be able to add an area by name; the player who adds it SHALL start editing it. The editor of an area SHALL be able to rename it, move its tab left or right, and remove it. A table SHALL keep at least one area. Removing an area SHALL keep its zones: any zone not shown in another area SHALL move to the first area.

#### Scenario: Remove an area without losing zones
- **WHEN** the editor removes the area Bank, whose Vault zone is in no other area
- **THEN** Bank's tab disappears and Vault is now in the first area

#### Scenario: Move a tab from the sheet
- **WHEN** the editor of Bank chooses Rename, move or remove area, then Move tab left
- **THEN** Bank's tab moves one place left for everyone

## ADDED Requirements

### Requirement: Move a tab from the Areas row
While a player edits an area, its tab in the Areas row SHALL have a button to move it one place left and one to move it one place right. A button SHALL be disabled when the tab is already at that end, and neither SHALL show when the table has one area. Players who are not editing that area SHALL not see them.

#### Scenario: Move the tab with its arrows
- **WHEN** Dave edits Bank, the second of Main, Bank and Hand, and taps its left arrow
- **THEN** the tabs read Bank, Main, Hand for every player, and Bank's left arrow is disabled

#### Scenario: Not while not editing
- **WHEN** Sam looks at the Areas row while Dave edits Bank
- **THEN** Sam sees no arrows
