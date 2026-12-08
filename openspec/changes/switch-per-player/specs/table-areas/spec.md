## ADDED Requirements

### Requirement: Switching a zone between shared and one per player
While editing an area, the editor SHALL be able to switch a zone between shared and one per player from its Edit sheet. Made per-player, every seat SHALL get a copy and the zone's cards SHALL go to the editor's copy; the editor SHALL choose which copies the area shows. Made shared, every copy's cards SHALL be gathered into the one zone, player by player in seat order. Areas showing the zone SHALL keep showing it, and the switch SHALL be announced.

#### Scenario: Shared to one per player
- **WHEN** Dave, editing Main, ticks One per player on the shared Character spread holding Hermione and saves
- **THEN** Dave and Sam each have a Character spread, Hermione is in Dave's, and the log reads "Dave made Character one per player"

#### Scenario: One per player to shared
- **WHEN** Dave unticks One per player on Character while his copy holds one card and Sam's holds two
- **THEN** there is one shared Character holding Dave's card then Sam's two, and the log reads "Dave made Character shared"

#### Scenario: Copies to show
- **WHEN** Dave ticks One per player on a zone and chooses Every player and Show as zones
- **THEN** Main shows every player's copy as its own zone
