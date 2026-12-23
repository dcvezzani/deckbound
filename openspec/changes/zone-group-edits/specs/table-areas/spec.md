## ADDED Requirements

### Requirement: Duplicating zones
With zones selected while editing an area, the bar SHALL offer Duplicate: each selected zone gets an empty copy right after it in the area, with its kind and settings (a free zone's height, lock and card positions too) and the next free numbered name. A per-player zone's copy SHALL be per-player with the same copies shown. It SHALL be one action, one log entry and one Undo step.

#### Scenario: Duplicate a column
- **WHEN** the editor of Main selects T1, an overlapping column with three cards, and chooses Duplicate
- **THEN** an empty overlapping column named T1 2 appears right after T1 and the log says the editor duplicated T1

#### Scenario: Numbering continues
- **WHEN** Main already has Pyramid and Pyramid 2 and the editor duplicates Pyramid
- **THEN** the copy is named Pyramid 3

### Requirement: Editing zones together
With two or more zones selected while editing an area, the bar SHALL offer Edit, a sheet with the settings all of them have; a setting they disagree on SHALL show Mixed and stay unless changed. It SHALL also offer Kind for all, warning when free zones would lose their layouts and refusing, naming them, when a zone must be empty and is not, and Name as, numbering them in board order. Saving SHALL be one action, log entry and Undo step.

#### Scenario: One width for four
- **WHEN** the editor selects four foundations, two Fit and two Half, and sets Width to Half
- **THEN** all four are Half and the log says the editor edited 4 zones

#### Scenario: Mixed stays
- **WHEN** the editor selects zones whose colours differ, changes only Compact and saves
- **THEN** each keeps its own colour

#### Scenario: Numbered names
- **WHEN** the editor selects seven columns and enters Tableau in Name as
- **THEN** they are named Tableau 1 to Tableau 7 in their board order

#### Scenario: Changing kind warns
- **WHEN** the selection includes two free zones holding cards and the editor sets Kind to Spread
- **THEN** the sheet warns that 2 free zones will lose their card spots and positions before saving

#### Scenario: Kind refused
- **WHEN** the editor sets Kind to Text for zones one of which holds cards
- **THEN** nothing changes and the sheet names the zone that must be emptied first

### Requirement: Removing empty zones
While editing an area, the editor SHALL be able to remove its empty zones (no cards; every copy, for a per-player zone), never text or counter zones nor a deck's home pile. A confirm SHALL list them first, noting any also shown in another area. It SHALL be one action, log entry and Undo step.

#### Scenario: Tidy up
- **WHEN** Main holds Stock (a deck's home, empty), Notes (text), P1 (two cards) and empty P2 and P3, and the editor chooses Remove empty zones and confirms
- **THEN** P2 and P3 are removed and Stock, Notes and P1 stay

#### Scenario: Shown elsewhere
- **WHEN** an empty zone in Main is also shown in Area 2
- **THEN** the confirm says it is also in Area 2 and that removing it takes it off the table
