# Spec Delta

## MODIFIED Requirements

### Requirement: Areas
A table SHALL have one or more named areas in tab order. Each area SHALL list its zones in order. A zone MAY appear in more than one area; it is then the same zone, so a change to it shows in every area it is in. A per-player zone SHALL appear as the editor chose: the viewed seat's copy, every seat's copy, or one seat's copy. A new table SHALL start with one area, Main, holding its starting zones, and a deck loaded onto the table SHALL add its pile to the first area.

#### Scenario: A new table
- **WHEN** a host creates a table with the standard layout and loads a deck
- **THEN** the table has one area, Main, holding Discard, Table and the deck's pile

#### Scenario: One zone in two areas
- **WHEN** the counter zone Scores is shown in both Main and Characters and a player raises a counter in Characters
- **THEN** the same counter shows the new value in Main

#### Scenario: The viewed player's copy
- **WHEN** Main shows Bank as the viewed player's copy and Dave taps Sally's chip
- **THEN** Main shows Sally's Bank in that place

### Requirement: Editing an area's zones
While editing an area, the editor SHALL be able to add a zone to it (with a name, a kind and optionally one per player), show a zone from another area in it, move its zones earlier or later, and edit a zone's name, kind, width and new-row setting. When adding or showing a per-player zone, the editor SHALL choose which copies the area shows. The Add zone sheet SHALL stay open after adding a zone, keeping its entries, until the editor closes it.

#### Scenario: Add a zone to the area being edited
- **WHEN** Alex, editing Characters, adds a spread named Heroes
- **THEN** Heroes appears in Characters and not in Main

#### Scenario: Add similar zones quickly
- **WHEN** the editor adds a column named P1, changes the name to P2 and adds again
- **THEN** both columns are in the area and the sheet is still open showing P2 and Column

## ADDED Requirements

### Requirement: Every player's copies together
An area showing every seat's copy of a per-player zone SHALL show them as one block in that place: one row per seat in seat order, each row its own zone for dropping and handling, including seats that join later. Moving or removing the block SHALL move or remove it as a whole.

#### Scenario: Everyone's Bank
- **WHEN** an area shows every player's copy of Bank at a table with Dave, Sally and Fred
- **THEN** the area has one Bank block with Dave's, Sally's and Fred's rows in seat order, and a card dropped on Sally's row lands in Sally's Bank

### Requirement: Telling players' zones apart
A copy of a per-player zone shown as every player's copy or as one chosen player's copy SHALL carry that player's color as a strip along its side and be labelled with the player's name ("Sally's Bank").

#### Scenario: A pinned copy
- **WHEN** an area shows Sally's copy of Bank
- **THEN** it is titled "Sally's Bank" with a strip in Sally's color, whoever's side is being viewed
