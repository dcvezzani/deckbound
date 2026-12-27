## ADDED Requirements

### Requirement: Saving and adding zone groups
With two or more zones selected while editing an area, a player SHALL be able to save them to My zones as a named group holding each zone's definition in board order, without cards. Groups SHALL be listed, renamed and deleted like saved zones. Adding a group SHALL put its zones, empty and in order, at the end of the area being edited, numbering any name the table already has, as one action with one log entry and one Undo step.

#### Scenario: Saving P1 to P7
- **WHEN** Dave selects P1 to P7 in Main, chooses Save…, names it Players and saves
- **THEN** My zones lists Players as a group of 7 zones: P1, P2, P3, P4, P5, P6, P7

#### Scenario: Adding the group to another table
- **WHEN** Dave, editing Main at a new table, chooses Add zone, From My zones, Add Players
- **THEN** P1 to P7 appear at the end of Main in that order, empty, as overlapping columns on one line, and the log says Dave added Players: 7 zones

#### Scenario: Names already taken
- **WHEN** the table already has P1 to P7 and Dave adds Players
- **THEN** the new zones are named P1 2 to P7 2

#### Scenario: One Undo
- **WHEN** Dave adds Players and taps Undo
- **THEN** all seven added zones are gone

#### Scenario: One zone selected
- **WHEN** Dave selects only Pyramid and chooses Save…
- **THEN** Pyramid is saved as a single zone, as from its Edit sheet
