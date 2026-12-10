## ADDED Requirements

### Requirement: Turn rule
The host SHALL choose the table's turn rule: Relaxed (the default) or Strict. Changing it SHALL be logged and everyone told. Only the host SHALL change it.

#### Scenario: The host makes turns strict
- **WHEN** the host sets the turn rule to Strict
- **THEN** everyone sees the change in the log and the table settings show Strict

#### Scenario: A guest cannot change it
- **WHEN** a player who is not the host tries to change the turn rule
- **THEN** the request is refused

## MODIFIED Requirements

### Requirement: Turn-based mode behavior
In turn-based mode with the Relaxed turn rule, every seated player SHALL be able to act on shared zones and other players' zones at any time. With the Strict rule, only the active player SHALL be able to change shared zones or other players' zones. Under either rule every player SHALL still be able to view cards, chat, rearrange their own hand, use Show, change counters and notes, edit areas, and change whose turn it is.

#### Scenario: Out-of-turn action blocked
- **WHEN** a non-active player tries to draw from a shared pile in turn-based mode with the Strict rule
- **THEN** the action is refused with "It's Sam's turn" and the table is unchanged

#### Scenario: Answering on someone else's turn under Relaxed
- **WHEN** it is Sam's turn with the Relaxed rule, and Dave plays a card from his hand onto Table
- **THEN** the card is on Table and the turn is still Sam's
