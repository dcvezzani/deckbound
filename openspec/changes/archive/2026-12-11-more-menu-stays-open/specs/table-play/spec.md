## MODIFIED Requirements

### Requirement: Selected-card actions
While cards are selected, a toolbar SHALL replace the bottom tabs at the same height and show how many are selected, and from how many zones when more than one. It SHALL offer Info for exactly one card, Point, Clear and More…, and SHALL fit on one line on a phone without scrolling. Flip, Rotate and Reverse SHALL be hidden while any selected card is in another player's hand or per-player zone. The tabs SHALL return when the selection clears.

#### Scenario: Rotate a card
- **WHEN** a player selects a face-up card, taps More… and taps Rotate
- **THEN** the card turns a quarter turn for everyone and keeps its size, and the menu stays open

#### Scenario: Info for one card
- **WHEN** a player selects one card and taps Info
- **THEN** card info opens for that card

#### Scenario: The hand stays put
- **WHEN** a player taps a card in their hand to select it
- **THEN** the toolbar replaces the bottom tabs and the hand does not move

#### Scenario: Flip across zones
- **WHEN** a player selects a card in their hand and two in the Table spread, taps More… and taps Flip
- **THEN** all three cards turn over and stay selected, and the menu offered no Reverse

#### Scenario: Fits on a phone
- **WHEN** a player on a phone selects three cards in their hand
- **THEN** the count, Point, Clear and More… all show on one line, none cut off

### Requirement: The selection toolbar's More menu
More… on the selection toolbar SHALL open a small menu with Flip, Rotate (a quarter turn), Reverse (one zone only) and Paint (a toggle showing whether it is on). Choosing Flip, Rotate or Reverse SHALL act and keep the menu open, so an action can be repeated on the same cards; toggling Paint SHALL keep it open; a press outside or Escape SHALL close it, and it SHALL close when the selection clears. When only Paint would be left in the menu, Paint SHALL show on the toolbar instead of More….

#### Scenario: Rotate twice
- **WHEN** a player selects a card, opens More… and taps Rotate twice
- **THEN** the card has turned half a turn and the menu is still open

#### Scenario: Paint stays open
- **WHEN** a player opens More… and turns Paint off
- **THEN** Paint shows off and the menu stays open until they press outside it

#### Scenario: Cards in another player's hand
- **WHEN** a player selects a card back in another player's hand
- **THEN** the toolbar shows Paint, Point and Clear and no More…

## ADDED Requirements

### Requirement: The selection survives Flip, Rotate and Reverse
Cards a player has selected SHALL stay selected after that player flips, rotates or reverses them, including cards that become hidden from them (turned face down on a shared zone). Other players SHALL NOT be able to follow those hidden cards because of this, and moves, shuffles, cuts and deals SHALL keep hiding which hidden card is which from everyone.

#### Scenario: Flip and back
- **WHEN** a player selects a face-up card on the Table, opens More…, taps Flip and then Flip again
- **THEN** the card is face down after the first tap and face up after the second, selected throughout, with the menu open

#### Scenario: Others cannot follow
- **WHEN** Alex turns a selected Table card face down
- **THEN** Sam's view of that card changes as it does today, and Sam is told nothing that links it to the face-up card it was
