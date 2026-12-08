## ADDED Requirements

### Requirement: Log highlights plays and turn changes
The Log panel SHALL mark each play (cards moved from the player's own hand to a non-hand zone) with a distinct PLAYED tag showing how many cards that entry played and how many that player has played since the last turn change. Turn-change entries SHALL be drawn as full-width dividers, and the running counts SHALL restart after each divider.

#### Scenario: Plays within a turn
- **WHEN** in turn-based mode it becomes Sam's turn and Sam plays one card, then two cards
- **THEN** the log shows a "Sam's turn" divider, then a PLAYED tag reading 1 this turn, then a PLAYED ×2 tag reading 3 this turn

#### Scenario: Turn handed over by chip hold
- **WHEN** Sam presses and holds Dave's chip, chooses Make it Dave's turn, and Dave plays a card
- **THEN** the log shows a "Sam gave the turn to Dave" divider and Dave's PLAYED tag reads 1 this turn

#### Scenario: Real-time table
- **WHEN** the table is in real-time mode and a player plays cards
- **THEN** the entries show PLAYED tags with the number of cards each played, and no turn dividers or running counts appear
