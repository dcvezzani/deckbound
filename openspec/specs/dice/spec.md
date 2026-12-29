# dice Specification

## Purpose

Dice zones let everyone at a table roll shared or per-player dice that all players can trust: which dice a zone holds, which of them each player rolls, how a roll is made and shown, and rolling for a player who has stepped away.

## Requirements

### Requirement: Dice zones
A zone MAY have the Dice kind. Its form SHALL set how many d4, d6, d8, d10, d12 and d20 it holds, from 1 to 20 dice in total. The zone SHALL show each die with its kind and its value, or no value before its first roll. Cards SHALL NOT be moved into a dice zone, and a zone holding cards SHALL NOT become one. A dice zone MAY be one per player, each copy holding its own values.

#### Scenario: Add a dice zone
- **WHEN** Dave, editing Main, adds a Dice zone with 3 d6 and 1 d20
- **THEN** everyone sees a zone with three d6 and one d20, none of them showing a value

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
