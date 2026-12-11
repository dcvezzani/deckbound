## ADDED Requirements

### Requirement: Show and Hide on the selection toolbar
When every selected card is in the player's own hand, the selection toolbar SHALL offer Show, when any of them isn't shown to everyone, which shows them all to everyone, and Hide, when any of them is shown, which stops showing them all. Show and Hide SHALL come after Point among the toolbar's actions.

#### Scenario: Show two, hide them
- **WHEN** Dave selects two cards in his hand, taps Show, then taps Hide
- **THEN** Sam sees both faces after Show and only backs after Hide, and the cards stay selected

#### Scenario: Not for other cards
- **WHEN** Dave selects a card on the Table, or a card in his hand together with one on the Table
- **THEN** the toolbar offers neither Show nor Hide
