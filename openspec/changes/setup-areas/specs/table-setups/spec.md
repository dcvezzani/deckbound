## ADDED Requirements

### Requirement: Setups carry areas
Saving a table as a setup SHALL record its areas in tab order with the zones each shows and, for a per-seat zone, which copies (the viewed player's, every player's, or one seat by position) and whether it shows by player or as zones. Applying SHALL rebuild them the same way. A zone in no area SHALL go to the first area, and a seat position beyond the seated players SHALL show the viewed player's copy.

#### Scenario: Save and apply a table with areas
- **WHEN** the host saves a table with areas Main, Public and Characters as a setup and applies it to a new table
- **THEN** the new table has Main, Public and Characters in that order, each showing the same zones

#### Scenario: Per-player choices kept
- **WHEN** the saved table's Public area shows every player's Bank as zones
- **THEN** after applying, Public shows every player's Bank as zones

#### Scenario: Older setup
- **WHEN** the host applies a setup saved before setups carried areas
- **THEN** the table has one area, Main, holding every zone

### Requirement: Editing a setup's areas
The setup editor SHALL show the setup's areas in order and let its owner add, rename, reorder and remove areas, and choose which zones each area shows, with the copies and Show as choices for per-seat zones. A setup SHALL keep at least one area once it has areas. A new zone SHALL join the first area, and a zone shown in no area SHALL be flagged.

#### Scenario: Add an area in the editor
- **WHEN** the owner adds an area named Characters, ticks the Character zone for it and saves
- **THEN** applying the setup gives a table with a Characters area showing Character

#### Scenario: A zone in no area
- **WHEN** the owner unticks a zone in every area
- **THEN** the editor flags it as in no area, and applying puts it in the first area
