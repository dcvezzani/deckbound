## ADDED Requirements

### Requirement: Going back to a log entry
Any seated player SHALL be able to tap one of the log entries for the 50 most recent table changes and, after confirming on a sheet listing the actions it undoes, return the table to how it was right after that entry. Everyone SHALL be told and the log SHALL record it. Seats, the log and area locks SHALL stay. It SHALL NOT go back past a seat joining or leaving or a deck loaded or removed. Its player SHALL be able to undo it.

#### Scenario: Going back three actions
- **WHEN** Dave taps the log entry "Dave flipped the Stock's top", after which Sam drew a card, Dave moved 6♦ to Pyramid and Sam moved a card to the Discard
- **THEN** a sheet asks "Go back to here?" and lists those three actions, and on Go back the table is as it was right after the flip

#### Scenario: Everyone is told
- **WHEN** Dave goes back three actions
- **THEN** Sam sees a notice that Dave went back, and the log says Dave went back to "Dave flipped the Stock's top", undoing 3 actions

#### Scenario: Cancel
- **WHEN** Dave taps a log entry and chooses Cancel
- **THEN** nothing changes and nobody is told

#### Scenario: Undoing it
- **WHEN** Dave goes back and taps Undo within 10 seconds, before anyone acts
- **THEN** the table is as it was before he went back

#### Scenario: Only the last 50
- **WHEN** the table has had 80 changes
- **THEN** only the entries for the 50 most recent can be tapped to go back

#### Scenario: A seat change is a limit
- **WHEN** Kim took a seat after the flip
- **THEN** the flip's entry cannot be tapped to go back, and the entries from Kim's seat change onwards can
