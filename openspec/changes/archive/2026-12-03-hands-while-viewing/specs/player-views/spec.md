# Spec Delta

## ADDED Requirements

### Requirement: Dropping into another player's hand
While a player views another player's side of the table, that player's hand row SHALL be a drop target: releasing dragged cards on it SHALL add them at the end of the hand, and holding over it SHALL open the lens to choose their position.

#### Scenario: Give a card from my hand into Sally's hand
- **WHEN** Dave, viewing Sally's side, drags a card from his docked hand and releases it on Sally's hand row
- **THEN** the card is the last card in Sally's hand
