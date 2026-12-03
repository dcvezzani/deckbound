# Spec Delta

## MODIFIED Requirements

### Requirement: Player chips
The table SHALL show one chip per seated player along the top, in seat order, each with the player's name and color, their hand's card count, "(you)" on the viewer's own chip, a turn marker in turn-based mode, a mark while someone is viewing their hand, "shared phone" while they are a guest or a phone's host and someone else is holding that phone, and "away" while they are otherwise disconnected. The chips SHALL scroll sideways when they do not fit.

#### Scenario: Counts and turn
- **WHEN** Sally holds 5 cards and it is Sally's turn in turn-based mode
- **THEN** Sally's chip shows 5 and a turn marker

#### Scenario: A guest not holding the phone
- **WHEN** Sam is a guest on Dave's phone and Dave is holding it
- **THEN** every participant sees "shared phone" on Sam's chip, not "away"
