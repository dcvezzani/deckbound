## ADDED Requirements

### Requirement: Compact dice fill free space
A compact dice zone with 4 to 9 dice SHALL share a line with the zone before or after it when there is room for that zone and at least 3 dice side by side, wrapping its dice to the width it gets. Otherwise it SHALL show its dice in one row as far as they fit. Zones with fewer or more dice, and zones that are not compact, SHALL be laid out as before.

#### Scenario: Beside two piles
- **WHEN** a phone shows Loot and Discard and then a compact zone with 7 dice
- **THEN** the dice zone is beside Discard with its dice in several rows, and the zone after it moves up

#### Scenario: No room
- **WHEN** the zones before and after it take the full width
- **THEN** the 7 dice are in one row on the zone's own line

#### Scenario: Wide screen
- **WHEN** a computer has room for Loot, Discard and all 7 dice
- **THEN** they share one line and the dice are in one row

#### Scenario: Many dice
- **WHEN** the compact zone has 10 or more dice
- **THEN** it is not squeezed beside another zone, and takes the width its dice need

#### Scenario: Few dice
- **WHEN** the compact zone has 1 to 3 dice
- **THEN** its dice stay in one row

### Requirement: Filling space keeps the arrangement
When compact dice fill free space, the order of the zones SHALL NOT change, Start a new row SHALL still begin a new line, the dice SHALL keep their size, and the board SHALL NOT scroll sideways.

#### Scenario: On its own line
- **WHEN** Start a new row is on for the dice zone
- **THEN** it starts a new line, also when it would fit beside Discard

#### Scenario: Same order
- **WHEN** an area holds Loot, Discard, Dice and Rules in that order and the dice move up beside Discard
- **THEN** Rules still comes after Dice
