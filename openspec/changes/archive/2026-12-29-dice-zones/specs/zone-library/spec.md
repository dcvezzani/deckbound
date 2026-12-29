## ADDED Requirements

### Requirement: Saved dice zones
A dice zone saved to a player's zone library, alone or in a group, SHALL hold its dice and table default, and SHALL NOT hold dice values, the last roll or any player's picks. Its summary on the Zones page SHALL name its dice.

#### Scenario: Save and add dice
- **WHEN** Dave saves a dice zone with 2 d6 reading 4 and 6, then adds it to another table
- **THEN** the new zone holds 2 d6 without values, and the Zones page describes the saved zone as 2d6
