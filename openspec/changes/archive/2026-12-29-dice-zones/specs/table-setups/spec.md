## ADDED Requirements

### Requirement: Setups carry dice zones
A setup SHALL record dice zones with their dice and table default, the setup editor SHALL offer the Dice kind with the same dice fields as the table, and applying a setup SHALL create the dice zones. A setup SHALL NOT record dice values, the last roll or any player's picks, and SHALL NOT deal cards to a dice zone.

#### Scenario: Save and apply dice
- **WHEN** the host saves a table whose dice zone holds 3 d6 and 1 d20 with the d20 as table default, and applies the setup to a new table
- **THEN** the new table has that dice zone with no values, and the d20 is marked for every player
