# Spec Delta

## MODIFIED Requirements

### Requirement: Ending a turn
The active player SHALL end their turn explicitly, either with the Next button in the turn bar or by holding their own chip and choosing I'm done in the player menu. The turn SHALL pass to the next occupied seat in the current direction (clockwise by default), whether or not that player is connected, and SHALL wait for them. When the active player leaves the table, the turn SHALL pass to the next occupied seat.

#### Scenario: Next
- **WHEN** the active player in seat 2 of 3 taps Next
- **THEN** the player in seat 3 becomes active and everyone sees the turn move

### Requirement: Changing whose turn it is
Any seated player SHALL be able to make it any seated player's turn at any time in turn-based mode by holding that player's chip, choosing Make it their turn in the player menu, and confirming a prompt that names the current and the new active player. Everyone SHALL be notified and the change SHALL be logged. In real-time mode the player menu SHALL NOT offer turn actions.

#### Scenario: Take the turn back
- **WHEN** it is Sam's turn and Alex holds his own chip, chooses Make it my turn and confirms "Make it your turn?"
- **THEN** it is Alex's turn and the log reads "Alex gave the turn to Alex"
