## ADDED Requirements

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
