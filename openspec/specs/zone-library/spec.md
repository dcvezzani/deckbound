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
