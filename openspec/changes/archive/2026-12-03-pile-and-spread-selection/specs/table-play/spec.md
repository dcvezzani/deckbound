# Spec Delta

## MODIFIED Requirements

### Requirement: Pile actions
Tapping a pile SHALL open its actions: Show (when it holds cards the player cannot see), Shuffle, Draw 1 into one's hand, Deal (see Dealing to chosen players), Turn over, All face down, All face up, Gather all cards here, and Top card info (see card-info). Shuffling SHALL use the server's secure random number generator.

#### Scenario: Deal
- **WHEN** a player chooses Deal with 3 on a pile of 52 with four players seated, leaving every player chosen
- **THEN** each player's hand gets 3 cards and the pile holds 40

#### Scenario: Gather
- **WHEN** a player chooses Gather all cards here on the deck's pile
- **THEN** every card on the table returns to that pile face down and upright

#### Scenario: Top card info
- **WHEN** a player chooses Top card info on a Discard pile whose top card is face up
- **THEN** card info opens for that card

#### Scenario: All face down
- **WHEN** a player chooses All face down on a pile with some cards face up
- **THEN** every card in the pile is face down, in the same order

### Requirement: Selected-card actions
While cards are selected, a toolbar SHALL take the place of the bottom tabs, at the same height, so nothing else on the screen moves, and SHALL show how many are selected and offer Flip, Rotate (a quarter turn clockwise), Reverse (reverse the selected cards among the places they occupy; with one card selected, nothing changes), Paint (see card-handling) and Clear, and Info when exactly one card is selected (see card-info). The bottom tabs SHALL return when the selection clears.

#### Scenario: Rotate a card
- **WHEN** a player selects a face-up card and taps Rotate
- **THEN** the card turns a quarter turn for everyone and keeps its size

#### Scenario: Info for one card
- **WHEN** a player selects one card and taps Info
- **THEN** card info opens for that card

#### Scenario: The hand stays put
- **WHEN** a player taps a card in their hand to select it
- **THEN** the toolbar replaces the bottom tabs and the hand does not move
