# Spec Delta

## MODIFIED Requirements

### Requirement: Tap to select
Tapping a card in a spread, column, free zone, the player's own hand, or another player's hand shown on that player's side of the table SHALL toggle its selection. A selection SHALL belong to one zone: tapping a card in another zone SHALL start a new selection there. Selected cards SHALL be highlighted. Tapping a pile SHALL open its actions instead (see table-play). Spectators SHALL NOT select cards.

#### Scenario: Select two cards
- **WHEN** a player taps two cards in their hand
- **THEN** both are highlighted and the toolbar reads "2 selected"

#### Scenario: Pick cards from another player's hand
- **WHEN** Alex, viewing Sam's side, taps two card backs in Sam's hand and pulls one up
- **THEN** both cards are carried and can be dropped anywhere
