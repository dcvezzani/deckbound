## MODIFIED Requirements

### Requirement: Dice zones
A zone MAY have the Dice kind. Its form SHALL set the dice it holds, from 1 to 20 in total: plain dice with any number of sides from 2 to 1,000, and copies of the editor's own die designs. The zone SHALL show each die with its name and what it reads, or no value before its first roll. Cards SHALL NOT be moved into a dice zone, and a zone holding cards SHALL NOT become one. A dice zone MAY be one per player, each copy holding its own values.

#### Scenario: Add a dice zone
- **WHEN** Dave, editing Main, adds a Dice zone with 3 d6 and 1 d20
- **THEN** everyone sees a zone with three d6 and one d20, none of them showing a value

#### Scenario: An unusual number of sides
- **WHEN** Dave adds a plain die with 7 sides
- **THEN** the zone shows a d7 and each roll of it gives 1 to 7

#### Scenario: Cards are refused
- **WHEN** a player drops a card on a dice zone
- **THEN** the card stays where it was

#### Scenario: Changing the dice
- **WHEN** the zone shows 3 d6 reading 4, 6 and 2 and an editor changes it to 2 d6
- **THEN** the zone keeps the first two d6, still reading 4 and 6

#### Scenario: Too many dice
- **WHEN** an editor tries to set 21 dice
- **THEN** the form does not allow it

## ADDED Requirements

### Requirement: Dice of the same kind in different colors
A dice zone's form SHALL let plain dice have a die color and a glyph color, and SHALL allow several entries with the same number of sides. Each entry SHALL be counted, picked and rolled on its own.

#### Scenario: Red and blue
- **WHEN** Dave adds 2 red d6 and 2 blue d6 and picks the red ones
- **THEN** Roll 2 rolls only the red dice

### Requirement: Designed dice in a zone
The zone form and the setup editor SHALL offer the player's own designs next to plain dice. Adding one SHALL copy the design into the zone. Later changes to or deletion of the design SHALL NOT change the copy. Setups and saved zones SHALL carry the copy, so players without the design can use them. Designed dice SHALL be picked, preset, rolled and rolled for like plain dice.

#### Scenario: The design changes later
- **WHEN** Dave adds House die to a table and then edits House die on My dice
- **THEN** the table's House die is unchanged

#### Scenario: Someone else's setup
- **WHEN** Sam applies Dave's shared setup with a House die in it
- **THEN** Sam's table has the House die, and Sam's My dice does not list it

### Requirement: Results of designed dice
The last roll and the log SHALL give each rolled die's result: a number side as its number, and another side as its name, followed by its number in brackets if it has one. A total SHALL be shown when more than one die is rolled and at least one rolled side has a number; sides without a number SHALL add nothing. Past results SHALL keep reading the same after the zone's dice change.

#### Scenario: A mix
- **WHEN** Dave rolls two House dice that come up Lightning, which has no number, and Heart, which counts 2
- **THEN** the log reads like "Dave rolled 2 House die: Lightning + Heart (2) = 2"

#### Scenario: Symbols only
- **WHEN** two dice come up Lightning and Shield and neither side has a number
- **THEN** the log reads like "Dave rolled 2 House die: Lightning, Shield", without a total

#### Scenario: The die is removed later
- **WHEN** an editor removes House die from the zone after that roll
- **THEN** the log entry still names Lightning and Heart

### Requirement: Existing dice zones keep working
Dice zones, setups and saved zones made before dice had designs SHALL keep their dice, table default, values and players' picks.

#### Scenario: A table from before
- **WHEN** a table holds 3 d6 reading 1, 2 and 3 with two of them picked by Dave, and the app is updated
- **THEN** the same dice read the same values and Dave's two are still picked
