## MODIFIED Requirements

### Requirement: Selected-card actions
While cards are selected, a toolbar SHALL replace the bottom tabs at the same height and show how many are selected, and from how many zones when more than one. It SHALL offer Info for exactly one card, Point, Clear and More…, and SHALL fit on one line on a phone without scrolling. Flip, Rotate and Reverse SHALL be hidden while any selected card is in another player's hand or per-player zone. The tabs SHALL return when the selection clears.

#### Scenario: Rotate a card
- **WHEN** a player selects a face-up card, taps More… and taps Rotate
- **THEN** the card turns an eighth turn (45° clockwise) for everyone and keeps its size, and the menu stays open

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

#### Scenario: Eight positions
- **WHEN** a player taps Rotate eight times on one card
- **THEN** the card passes through every 45° position and ends upright

### Requirement: The selection toolbar's More menu
The selection toolbar SHALL show the selection's actions on the bar itself, in this order: Info (one card), Point, Flip, Rotate (an eighth turn, 45° clockwise), Reverse (one zone only) and Paint (a toggle showing whether it is on), with the count at the start and Clear at the end. No menu SHALL float over the cards. Acting, or toggling Paint, SHALL keep the bar as it is, so an action can be repeated.

#### Scenario: Rotate twice
- **WHEN** a player selects a card on a phone, taps More… until Rotate shows, and taps Rotate twice
- **THEN** the card has turned half a turn and Rotate is still on the bar

#### Scenario: Paint stays open
- **WHEN** a player shows Paint on the bar and turns it off
- **THEN** Paint shows off and stays on the bar

#### Scenario: Nothing hidden
- **WHEN** a player selects a card in their hand and shows Flip on the bar
- **THEN** no menu covers the hand

#### Scenario: Cards in another player's hand
- **WHEN** a player selects a card back in another player's hand
- **THEN** the toolbar offers Point, Paint and Clear, and no Flip, Rotate or Reverse
