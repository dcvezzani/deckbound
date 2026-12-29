# zone-library Specification

## Purpose

Each player keeps a private library of saved zone definitions (settings, height, lock and card positions, no cards) that they can rename, delete and add as independent copies to any table they are editing.

## Requirements

### Requirement: Saving a zone
A player editing an area SHALL be able to save any of its zones (not hands) to their zone library under a name, defaulting to the zone's name. A saved zone SHALL hold the zone's definition: its kind and display settings, one per player, a text zone's text, and for a free zone its height, lock and card positions (its current spots when it has no positions). It SHALL hold no cards. Saving under a name already in the library SHALL offer to replace that zone.

#### Scenario: Save a pyramid
- **WHEN** Dave edits Main and saves Pyramid, a free zone with 28 card positions and a locked height, to My zones
- **THEN** his zone library has a zone named Pyramid holding the free kind, the height, the lock and the 28 positions, and no cards

#### Scenario: Positions from the current layout
- **WHEN** Dave saves a free zone that has cards but no card positions
- **THEN** the saved zone's positions are its cards' current spots

#### Scenario: Same name
- **WHEN** Dave saves a zone named Pyramid and already has a saved zone named Pyramid
- **THEN** he is asked whether to replace it, and nothing changes unless he agrees

### Requirement: The zone library page
The app SHALL offer a Zones page listing the player's saved zones, each with its name, kind and a short summary, where the player can rename and delete them. Saved zones SHALL be visible only to the player who saved them.

#### Scenario: Rename and delete
- **WHEN** Dave opens Zones, renames Pyramid to Big pyramid and deletes Old row
- **THEN** his library lists Big pyramid and no longer lists Old row

#### Scenario: Private
- **WHEN** Sam opens Zones
- **THEN** none of Dave's saved zones are listed

### Requirement: Saved zones are independent copies
A zone added from the library SHALL be a copy: later changes to or deletion of the saved zone SHALL not change it, and editing it at the table SHALL not change the saved zone.

#### Scenario: Deleting the saved copy
- **WHEN** Dave pulls Pyramid into a table and then deletes Pyramid from his library
- **THEN** the table's Pyramid zone is unchanged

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

### Requirement: Saved dice zones
A dice zone saved to a player's zone library, alone or in a group, SHALL hold its dice and table default, and SHALL NOT hold dice values, the last roll or any player's picks. Its summary on the Zones page SHALL name its dice.

#### Scenario: Save and add dice
- **WHEN** Dave saves a dice zone with 2 d6 reading 4 and 6, then adds it to another table
- **THEN** the new zone holds 2 d6 without values, and the Zones page describes the saved zone as 2d6
