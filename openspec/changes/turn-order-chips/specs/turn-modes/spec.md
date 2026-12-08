## MODIFIED Requirements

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
