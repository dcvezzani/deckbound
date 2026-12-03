# Spec Delta

## MODIFIED Requirements

### Requirement: Pile actions
Tapping a pile SHALL open its actions: Show (when it holds cards the player cannot see), Shuffle, Draw 1 into one's hand, Turn over, Gather all cards here, Deal a number of cards face down to each seated player, and Top card info (see card-info). Shuffling SHALL use the server's secure random number generator.

#### Scenario: Deal
- **WHEN** a player chooses Deal with 3 on a pile of 52 with four players seated
- **THEN** each player's hand gets 3 cards and the pile holds 40

#### Scenario: Gather
- **WHEN** a player chooses Gather all cards here on the deck's pile
- **THEN** every card on the table returns to that pile face down and upright

#### Scenario: Top card info
- **WHEN** a player chooses Top card info on a Discard pile whose top card is face up
- **THEN** card info opens for that card

### Requirement: Selected-card actions
While cards are selected, a toolbar SHALL show how many are selected and offer Flip, Rotate (a quarter turn clockwise), Reverse (reverse the selected cards among the places they occupy; with one card selected, nothing changes) and Clear, and Info when exactly one card is selected (see card-info).

#### Scenario: Rotate a card
- **WHEN** a player selects a face-up card and taps Rotate
- **THEN** the card turns a quarter turn for everyone and keeps its size

#### Scenario: Info for one card
- **WHEN** a player selects one card and taps Info
- **THEN** card info opens for that card
