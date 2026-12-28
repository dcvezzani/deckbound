# turn-modes Specification

## Purpose
Lets each table play in real time (everyone at once) or in turns (one active player at a time, in seat order), switch between them at any time, and run turns from the player chips with an explicit end of turn. Turn-based games can also be spread over hours or days.

## Requirements

### Requirement: Per-table mode
Each table SHALL be in either real-time or turn-based mode, starting in real-time. The current mode SHALL be shown in the table header.

#### Scenario: New table
- **WHEN** a host creates a table
- **THEN** the header shows Real-time

### Requirement: Switch mode at any time
Any seated player SHALL be able to switch the mode by tapping the mode badge and confirming. Everyone SHALL be notified and the switch SHALL be logged. Switching to turn-based SHALL make the host's seat active unless another seat is chosen. Spectators SHALL NOT switch the mode.

#### Scenario: A player switches to turns
- **WHEN** Sam, who is not the host, taps Real-time and confirms
- **THEN** the table is turn-based, the host's seat is active, and everyone is told

### Requirement: Real-time mode behavior
In real-time mode there SHALL be no turns: every seated player SHALL be able to act at any time, and the server SHALL apply actions in the order received. No turn bar SHALL be shown.

#### Scenario: Simultaneous grabs
- **WHEN** two players try to draw the last card of a pile at the same moment
- **THEN** the server gives the card to the action that arrived first, and the other player is told the pile is empty

### Requirement: Turn-based mode behavior
In turn-based mode with the Relaxed turn rule, every seated player SHALL be able to act on shared zones and other players' zones at any time. With the Strict rule, only the active player SHALL be able to change shared zones or other players' zones. Under either rule every player SHALL still be able to view cards, chat, rearrange their own hand, use Show, change counters and notes, edit areas, and change whose turn it is.

#### Scenario: Out-of-turn action blocked
- **WHEN** a non-active player tries to draw from a shared pile in turn-based mode with the Strict rule
- **THEN** the action is refused with "It's Sam's turn" and the table is unchanged

#### Scenario: Answering on someone else's turn under Relaxed
- **WHEN** it is Sam's turn with the Relaxed rule, and Dave plays a card from his hand onto Table
- **THEN** the card is on Table and the turn is still Sam's

### Requirement: Whose turn it is
In turn-based mode, every participant SHALL see whose turn it is in the player chips: the chips SHALL be in turn order starting with the active player at the left, the next player to its right, following the current direction, re-ordered at every turn change. The active player's chip SHALL be highlighted and read "your turn" for that player and "turn" for everyone else. A player whose turn begins SHALL be notified.

#### Scenario: Everyone sees the turn
- **WHEN** it becomes Sally's turn
- **THEN** Sally's chip is first in everyone's row and highlighted, it reads "your turn" for Sally and "turn" for everyone else

#### Scenario: Next player is to the right
- **WHEN** seats are Alex, Sam, Kim, Lee and it becomes Lee's turn
- **THEN** the chips read Lee, Alex, Sam, Kim from left to right

#### Scenario: Reversed direction
- **WHEN** it is Alex's turn and someone reverses the turn direction
- **THEN** the chips read Alex, Lee, Kim, Sam from left to right

### Requirement: Ending a turn
The active player SHALL end their turn explicitly, either with the Next button joined to their chip or by holding their own chip and choosing I'm done in the player menu. The turn SHALL pass to the next occupied seat in the current direction (clockwise by default), whether or not that player is connected, and SHALL wait for them. When the active player leaves the table, the turn SHALL pass to the next occupied seat.

#### Scenario: Next
- **WHEN** the active player in seat 2 of 3 taps Next on their chip
- **THEN** the player in seat 3 becomes active, moves to the front of everyone's chip row and everyone sees the turn move

### Requirement: Changing whose turn it is
Any seated player SHALL be able to make it any seated player's turn at any time in turn-based mode by holding that player's chip, choosing Make it their turn in the player menu, and confirming a prompt that names the current and the new active player. Everyone SHALL be notified and the change SHALL be logged. In real-time mode the player menu SHALL NOT offer turn actions.

#### Scenario: Take the turn back
- **WHEN** it is Sam's turn and Alex holds his own chip, chooses Make it my turn and confirms "Make it your turn?"
- **THEN** it is Alex's turn and the log reads "Alex gave the turn to Alex"

### Requirement: Seats are kept in turn-based mode
In turn-based mode, a player who disconnects SHALL keep their seat for as long as the table exists, so a game can be played over hours or days. The reconnect grace period that releases a disconnected player's seat SHALL apply only in real-time mode.

#### Scenario: Away for hours in a turn-based table
- **WHEN** a player in a turn-based table closes the app and returns hours later
- **THEN** they are still in their seat with their hand

### Requirement: Idle turn-based tables close
A turn-based table SHALL close when no action has been performed on it for the table's inactive lifetime, whether or not anyone is connected. The lifetime counts from the last action, is set by the host in whole days from 1 to 30, and defaults to 1 day. A real-time table SHALL close 30 minutes after nobody is connected.

#### Scenario: Idle for the lifetime
- **WHEN** a turn-based table with a 1-day lifetime has had no action for 24 hours
- **THEN** the table closes

#### Scenario: Activity restarts the clock
- **WHEN** a player acts on a turn-based table before its lifetime has passed
- **THEN** the lifetime counts again from that action

### Requirement: Turn rule
The host SHALL choose the table's turn rule: Relaxed (the default) or Strict. Changing it SHALL be logged and everyone told. Only the host SHALL change it.

#### Scenario: The host makes turns strict
- **WHEN** the host sets the turn rule to Strict
- **THEN** everyone sees the change in the log and the table settings show Strict

#### Scenario: A guest cannot change it
- **WHEN** a player who is not the host tries to change the turn rule
- **THEN** the request is refused

### Requirement: Turn button in the collapsed header
While the header is collapsed in turn-based mode, the mode pill SHALL read Next for the active player, and a tap SHALL end their turn as Next on their chip does. For other seated players it SHALL read whose turn it is (e.g. "Sam's turn"), and a tap SHALL only show a short note naming the active player. Pressing and holding it SHALL open the switch sheet for any seated player. While the header is visible, or in real-time mode, a tap on the pill SHALL open the switch sheet as before.

#### Scenario: Next while collapsed
- **WHEN** it is Dave's turn, his header is collapsed and he taps Next on the pill
- **THEN** the turn passes to the next player, and Dave's pill reads that player's turn

#### Scenario: Someone else's turn
- **WHEN** it is Sam's turn and Dave, with his header collapsed, taps the pill reading "Sam's turn"
- **THEN** Dave sees "It's Sam's turn" and the turn does not change

#### Scenario: Hold to switch
- **WHEN** Dave, with his header collapsed, presses and holds the pill
- **THEN** the "Switch to real-time?" sheet opens

#### Scenario: Header visible
- **WHEN** Dave's header is visible and he taps Turn-based
- **THEN** the "Switch to real-time?" sheet opens, as before

#### Scenario: A missing player
- **WHEN** it is Sam's turn and Sam is away
- **THEN** any seated player can expand the header, hold the next player's chip and choose Make it their turn

### Requirement: Turn order markers on the turn pill
While the header is collapsed in turn-based mode, the turn pill SHALL show, built into it, the active player's marker at its left and the next player's marker at its right, for every seated player. The next player SHALL be the one the turn passes to next in the current direction, and the markers SHALL follow every turn change and reversal. With a single seated player the right marker SHALL be left out.

#### Scenario: Who plays now and next
- **WHEN** seats are Dave, Sam, Jo, it is Dave's turn and both have their header collapsed
- **THEN** Dave's pill shows Dave's marker, Next, then Sam's marker, and Sam's pill shows Dave's marker, "Dave's turn", then Sam's marker

#### Scenario: Next moves them
- **WHEN** Dave taps Next
- **THEN** every pill shows Sam's marker at the left and Jo's at the right

#### Scenario: Reversed
- **WHEN** it is Dave's turn and someone reverses the turn direction
- **THEN** the marker at the right of everyone's pill becomes Jo's
