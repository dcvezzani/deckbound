## ADDED Requirements

### Requirement: Compact dice zones
A compact dice zone SHALL show only its header and its dice, small and close together, without the dice's names, the last roll or the actions under the dice. Each die SHALL keep its shape, colors and what it reads, SHALL be able to be picked, and SHALL keep its name for screen readers. Outside editing, the header line SHALL have a Roll button that says how many dice it rolls and works like the one under the dice, including holding it to roll for another player.

#### Scenario: Three dice
- **WHEN** Dave sets the Skull zone, with 3 dice, to Compact
- **THEN** everyone sees the three dice side by side without names, and Roll on the header line

#### Scenario: Pick and roll
- **WHEN** Dave taps two dice in a compact zone and taps Roll 2
- **THEN** those two dice are rolled, and the zone shows what they read

#### Scenario: Roll for another player
- **WHEN** Dave holds Roll on a compact zone's header line
- **THEN** he can choose Sam and roll for them

#### Scenario: While editing
- **WHEN** Dave edits the area that shows a compact dice zone
- **THEN** its header line has the editing buttons instead of Roll

#### Scenario: Spectators
- **WHEN** a spectator looks at a compact dice zone
- **THEN** they see the dice and no Roll button

### Requirement: Dice actions in the header menu
Outside editing, tapping the header of any dice zone, compact or not, SHALL open its menu with Roll, Roll for… when another player is seated, and Use table default when the player has their own picks. The menu SHALL also show the dice with their names, where they can be picked, and the last roll. A dice zone that is not compact SHALL keep its actions under the dice.

#### Scenario: Not compact
- **WHEN** Dave taps the header of a dice zone that is not compact
- **THEN** the menu offers Roll and Roll for…, and the same actions are still under the dice

#### Scenario: Names and last roll
- **WHEN** Sam taps the header of a compact dice zone after Dave rolled
- **THEN** the menu shows each die with its name, and what Dave rolled

#### Scenario: Another player's copy
- **WHEN** Dave opens the menu of Sam's copy of a one-per-player dice zone
- **THEN** it offers to roll for Sam and does not let Dave pick dice there
