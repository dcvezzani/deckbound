## MODIFIED Requirements

### Requirement: Selected-card actions
While cards are selected, a toolbar SHALL replace the bottom tabs at the same height and show how many are selected, and from how many zones when more than one. It SHALL offer Flip, Rotate (a quarter turn), Reverse (one zone only), Paint and Clear, and Info for exactly one card. Flip, Rotate and Reverse SHALL be hidden while any selected card is in another player's hand or per-player zone. The tabs SHALL return when the selection clears.

#### Scenario: Rotate a card
- **WHEN** a player selects a face-up card and taps Rotate
- **THEN** the card turns a quarter turn for everyone and keeps its size

#### Scenario: Info for one card
- **WHEN** a player selects one card and taps Info
- **THEN** card info opens for that card

#### Scenario: The hand stays put
- **WHEN** a player taps a card in their hand to select it
- **THEN** the toolbar replaces the bottom tabs and the hand does not move

#### Scenario: Flip across zones
- **WHEN** a player selects a card in their hand and two in the Table spread and taps Flip
- **THEN** all three cards turn over, and the toolbar offers no Reverse

### Requirement: Taking is visible to everyone
Taking cards out of another player's hand or per-player zone SHALL be recorded in the table log without naming any card the other players cannot see, and each player taken from SHALL get a notice naming who took how many cards, also when one move takes from several players or mixes their cards with others. The player taking SHALL NOT be able to flip, rotate, reverse or shuffle cards while they are still in another player's hand or per-player zone.

#### Scenario: The owner is told
- **WHEN** Alex takes one face-down card from Sam's hand into his own hand
- **THEN** the log reads that Alex took a card from Sam's hand, Sam sees a notice saying so, and no card is named to Kim

#### Scenario: Rearranging another player's cards is refused
- **WHEN** Alex tries to flip a card that is in Sam's hand
- **THEN** the flip is refused and the card is unchanged

#### Scenario: One move from several hands
- **WHEN** Alex drags one card from Sam's hand, one from Kim's hand and one from the Table spread to his hand together
- **THEN** Sam and Kim each get a notice that Alex took a card from them, and the log names no card either of them could not see
