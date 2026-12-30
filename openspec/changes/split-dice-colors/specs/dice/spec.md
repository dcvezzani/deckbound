## ADDED Requirements

### Requirement: Giving one die its own colors
In a dice form, a row of two or more plain dice SHALL offer Different color, which moves one die to a new row right below with the same colors, whose colors can then be changed alone. The number of dice SHALL NOT change. Once saved, the moved die SHALL keep what it reads, stay picked for each player who had picked it, and stay in the table default if it was there. Results SHALL count dice of the same kind next to each other together, whatever their colors.

#### Scenario: Two colors of d6
- **WHEN** Dave taps Different color on a row of 2 d6 and makes the new row blue
- **THEN** the zone has one cream d6 and one blue d6

#### Scenario: Three colors
- **WHEN** Dave taps Different color twice on a row of 3 d6
- **THEN** there are three rows of one d6 each

#### Scenario: A single die
- **WHEN** a row has one die, or holds a designed die
- **THEN** it has no Different color button

#### Scenario: Nothing else changes
- **WHEN** 2 d6 read 4 and 6, Sam has picked both, and Dave splits one off, colors it and saves
- **THEN** the dice still read 4 and 6, and Sam still has both picked

#### Scenario: Added after a split
- **WHEN** Dave splits one of 2 d6 off and then adds another d6 to the first row
- **THEN** the added die shows no value and is not picked

#### Scenario: Rolling both colors
- **WHEN** Dave rolls the cream d6 and the blue d6
- **THEN** the last roll reads like "Dave rolled 2d6: 4 + 6 = 10"

#### Scenario: At the limit
- **WHEN** the zone holds 20 dice
- **THEN** a die can still be split off, since the number of dice stays the same
