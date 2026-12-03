# Spec Delta

## MODIFIED Requirements

### Requirement: Every player's copies together
Every-player zones that follow each other in an area SHALL be shown together, by player: one row per seat in seat order, each row marked with that player's color and name and showing their hand count, and holding that player's copy of each of those zones, in area order, as compact columns. Each column SHALL be its own zone for dropping and handling, and seats that join later SHALL get a row. A single every-player zone SHALL be shown the same way.

#### Scenario: Everyone's Bank
- **WHEN** an area shows every player's copy of Bank at a table with Dave, Sally and Fred
- **THEN** the area has rows for Dave, Sally and Fred in seat order, each with their Bank, and a card dropped on Sally's Bank lands in Sally's Bank

#### Scenario: The whole table at a glance
- **WHEN** an area shows every player's copies of P1 to P7 in a row
- **THEN** each player has one row with their P1 to P7 side by side as compact columns

### Requirement: Editing an area's zones
While editing an area, the editor SHALL be able to add a zone to it (with a name, a kind, compact or not, and optionally one per player), show zones from other areas in it, move its zones earlier or later, and edit a zone's name, kind, compact setting, width and new-row setting. When adding or showing a per-player zone, the editor SHALL choose which copies the area shows. The Add zone sheet SHALL stay open after adding a zone, keeping its entries, until the editor closes it.

#### Scenario: Add a zone to the area being edited
- **WHEN** Alex, editing Characters, adds a spread named Heroes
- **THEN** Heroes appears in Characters and not in Main

#### Scenario: Add similar zones quickly
- **WHEN** the editor adds a column named P1, changes the name to P2 and adds again
- **THEN** both columns are in the area and the sheet is still open showing P2 and Column

## ADDED Requirements

### Requirement: Showing several zones at once
When showing zones from other areas, the editor SHALL be able to choose several zones at once, with one copies choice applying to the per-player ones, and add them together in their source order.

#### Scenario: Show several zones at once
- **WHEN** the editor of Full public ticks P1, P2 and P3 from Tableaus, chooses every player's copy and confirms
- **THEN** Full public shows every player's P1, P2 and P3, in that order
