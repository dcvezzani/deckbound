# dice Specification

## Purpose

Dice zones let everyone at a table roll shared or per-player dice that all players can trust: which dice a zone holds, which of them each player rolls, how a roll is made and shown, and rolling for a player who has stepped away.

## Requirements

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

### Requirement: Picking dice
A seated player SHALL be able to tap a die to pick or unpick it for their own rolls, whatever the turn rule. Their picks SHALL be kept for that zone until they change them, across rolls, reloads and devices, and SHALL NOT change any other player's picks. The zone SHALL mark only the viewer's own picks. The copies of a one-per-player zone SHALL share one set of picks for each player. Picking SHALL NOT be logged or end another player's chance to undo. Spectators SHALL NOT pick.

#### Scenario: Sticky picks
- **WHEN** Dave picks two d6, rolls, and reloads the page
- **THEN** the same two d6 are still picked for him

#### Scenario: Each player has their own
- **WHEN** Dave picks two d6 and Sam picks the d20
- **THEN** Dave sees the two d6 marked and Sam sees the d20 marked

#### Scenario: Picking out of turn
- **WHEN** the rule is Strict, it is Sam's turn and Dave taps a die
- **THEN** the die is picked for Dave

#### Scenario: Undo survives a pick
- **WHEN** Sam moves a card and Dave picks a die within Sam's 10 seconds
- **THEN** Sam can still undo the move, and Dave's pick stays

### Requirement: Table default dice
The zone's form SHALL offer a table default: the dice that are picked for every player who has not made their own selection in that zone. Without a default, those players SHALL have no dice picked. A player who clears all their picks has made their own selection, which rolls all dice. Use table default SHALL drop the player's own selection. Changing the default SHALL NOT change the picks of players who have their own selection.

#### Scenario: Before picking
- **WHEN** the table default is the d20 and Sam has never picked a die
- **THEN** the d20 is marked for Sam and Roll rolls only the d20

#### Scenario: Cleared picks mean all
- **WHEN** the table default is the d20 and Sam unpicks it
- **THEN** no die is marked for Sam and Roll rolls all the dice

#### Scenario: Back to the default
- **WHEN** Sam has picked two d6 and chooses Use table default
- **THEN** the d20 is marked for Sam, and a later change of the default changes Sam's dice too

#### Scenario: A new default
- **WHEN** Dave has picked two d6 and an editor changes the default to all d6
- **THEN** Dave's two d6 stay picked

### Requirement: Picks when the dice change
When a dice zone's dice change, picks and the table default SHALL lose the dice that were removed, and added dice SHALL start unpicked. A player whose picked dice were all removed SHALL go back to the table default.

#### Scenario: Some picks removed
- **WHEN** Dave has picked the d20 and one d6 and the d20 is removed from the zone
- **THEN** Dave's d6 is still picked

#### Scenario: Every pick removed
- **WHEN** Dave has picked only the d20 and the d20 is removed
- **THEN** Dave is back on the table default

### Requirement: Rolling dice
A dice zone SHALL have a Roll button that rolls the player's picked dice, or all dice when none are picked, and reads which ("Roll 2" or "Roll all"). The server SHALL roll each die at random. Everyone SHALL see the same values, with the rolled dice tumbling briefly unless the device asks for reduced motion. Other dice SHALL keep their values. The zone SHALL show the last roll: who rolled, the rolled values and their total. The log SHALL record every roll. Spectators SHALL NOT roll.

#### Scenario: Roll the picked dice
- **WHEN** the dice read 1, 2, 3 and 17, Dave has picked the first two d6 and taps Roll 2
- **THEN** only those two change, everyone sees the same values, and the log reads like "Dave rolled 2d6: 4 + 6 = 10"

#### Scenario: Roll all
- **WHEN** Dave has no dice picked and taps Roll all
- **THEN** every die in the zone is rolled

#### Scenario: Reduced motion
- **WHEN** a player's device asks for reduced motion and someone rolls
- **THEN** that player sees the new values without tumbling

### Requirement: Rolls and undo
A roll SHALL NOT be undoable with Undo. Going back to an earlier point in the log SHALL put the dice values back with the rest of the table, and SHALL leave every player's picks as they are.

#### Scenario: No free reroll
- **WHEN** Dave rolls
- **THEN** the Undo button is not offered to him for that roll

#### Scenario: Going back past a roll
- **WHEN** a player goes back to a log entry from before a roll
- **THEN** the dice read as they did then, everyone is told that the player went back, and nobody's picks change

### Requirement: Rolling and the turn rule
In real-time mode and under the Relaxed rule, any seated player SHALL be able to roll at any time. Under the Strict rule, a roll SHALL be refused unless the player it is rolled for is the active player.

#### Scenario: Strict, not my turn
- **WHEN** the rule is Strict, it is Sam's turn and Dave taps Roll for himself
- **THEN** nothing is rolled and Dave is told it is Sam's turn

#### Scenario: Strict, rolling for the active player
- **WHEN** the rule is Strict, it is Sam's turn and Dave rolls for Sam
- **THEN** the dice are rolled

### Requirement: Rolling for another player
A seated player SHALL be able to roll for any other seated player, connected or not, without leaving their own view, by holding Roll and choosing the player. A sheet SHALL show the dice with that player's current picks marked. Changes made there SHALL apply to that roll only. The zone's last roll and the log SHALL name both players.

#### Scenario: Sam has stepped away
- **WHEN** Sam has picked two d6 and is away, and Dave holds Roll, chooses Sam and taps Roll 2
- **THEN** the two d6 are rolled, and the zone and the log read like "Dave rolled for Sam: 2d6: 4 + 6 = 10"

#### Scenario: Other dice for one roll
- **WHEN** Dave, rolling for Sam, marks only the d20 and rolls
- **THEN** only the d20 is rolled, and Sam's own picks are still the two d6

### Requirement: Rolling on one-per-player dice zones
On a one-per-player dice zone, a roll SHALL change the copy of the player it is rolled for. Roll on another player's copy SHALL open the Roll for sheet for its owner. When that copy is not on the roller's screen, the roller SHALL be shown the result in a short message. On a shared dice zone Roll SHALL always roll as the player who taps it, also while they view another player's side.

#### Scenario: Only my copy is on screen
- **WHEN** Dave sees only his own copy, holds Roll, chooses Sam and rolls
- **THEN** Sam's copy changes, Dave's copy does not, and Dave sees a message with the result

#### Scenario: Another player's copy
- **WHEN** Dave taps Roll on Sam's copy
- **THEN** the Roll for sheet opens for Sam and nothing is rolled yet

#### Scenario: Shared dice on Sam's side
- **WHEN** Dave is viewing Sam's side and taps Roll on a shared dice zone
- **THEN** the log reads that Dave rolled, with Dave's picks

### Requirement: Roll for in the player menu
While the area on screen shows a dice zone, another seated player's menu SHALL offer "Roll dice for" that player, which opens the Roll for sheet. When the area shows several dice zones, the player SHALL choose the zone first. The menu SHALL NOT offer it to spectators or when the area has no dice zone.

#### Scenario: From Sam's chip
- **WHEN** Dave holds Sam's chip in an area with one dice zone and chooses Roll dice for Sam
- **THEN** the Roll for sheet opens for Sam

#### Scenario: No dice here
- **WHEN** Dave holds Sam's chip in an area without a dice zone
- **THEN** the menu does not offer to roll dice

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
