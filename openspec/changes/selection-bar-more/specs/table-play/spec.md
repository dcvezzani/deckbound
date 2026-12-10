## MODIFIED Requirements

### Requirement: Selected-card actions
While cards are selected, a toolbar SHALL replace the bottom tabs at the same height and show how many are selected, and from how many zones when more than one. It SHALL offer Info for exactly one card, Point, Clear and More…, and SHALL fit on one line on a phone without scrolling. Flip, Rotate and Reverse SHALL be hidden while any selected card is in another player's hand or per-player zone. The tabs SHALL return when the selection clears.

#### Scenario: Rotate a card
- **WHEN** a player selects a face-up card, taps More… and taps Rotate
- **THEN** the card turns a quarter turn for everyone and keeps its size, and the menu closes

#### Scenario: Info for one card
- **WHEN** a player selects one card and taps Info
- **THEN** card info opens for that card

#### Scenario: The hand stays put
- **WHEN** a player taps a card in their hand to select it
- **THEN** the toolbar replaces the bottom tabs and the hand does not move

#### Scenario: Flip across zones
- **WHEN** a player selects a card in their hand and two in the Table spread, taps More… and taps Flip
- **THEN** all three cards turn over, and the menu offered no Reverse

#### Scenario: Fits on a phone
- **WHEN** a player on a phone selects three cards in their hand
- **THEN** the count, Point, Clear and More… all show on one line, none cut off

## ADDED Requirements

### Requirement: The selection toolbar's More menu
More… on the selection toolbar SHALL open a small menu with Flip, Rotate (a quarter turn), Reverse (one zone only) and Paint (a toggle showing whether it is on). Choosing Flip, Rotate or Reverse SHALL act and close the menu; toggling Paint SHALL keep it open; a press outside SHALL close it. When only Paint would be left in the menu, Paint SHALL show on the toolbar instead of More….

#### Scenario: Paint stays open
- **WHEN** a player opens More… and turns Paint off
- **THEN** Paint shows off and the menu stays open until they press outside it

#### Scenario: Cards in another player's hand
- **WHEN** a player selects a card back in another player's hand
- **THEN** the toolbar shows Paint, Point and Clear and no More…
