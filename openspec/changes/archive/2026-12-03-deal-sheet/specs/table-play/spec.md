# Spec Delta

## MODIFIED Requirements

### Requirement: Pile actions
Tapping a pile SHALL open its actions: Show (when it holds cards the player cannot see), Shuffle, Draw 1 into one's hand, Deal (see Dealing to chosen players), Turn over, Gather all cards here, and Top card info (see card-info). Shuffling SHALL use the server's secure random number generator.

#### Scenario: Deal
- **WHEN** a player chooses Deal with 3 on a pile of 52 with four players seated, leaving every player chosen
- **THEN** each player's hand gets 3 cards and the pile holds 40

#### Scenario: Gather
- **WHEN** a player chooses Gather all cards here on the deck's pile
- **THEN** every card on the table returns to that pile face down and upright

#### Scenario: Top card info
- **WHEN** a player chooses Top card info on a Discard pile whose top card is face up
- **THEN** card info opens for that card

## ADDED Requirements

### Requirement: Dealing to chosen players
The Deal sheet SHALL let a player choose a number of cards for each recipient, the recipients (any combination of seated players, themselves included, with Everyone and Just me shortcuts; everyone by default), and whether the cards arrive face down (default) or face up. Cards SHALL be dealt one at a time round the chosen players in seat order. When the pile runs out, dealing SHALL stop and the dealer SHALL be told how many cards were dealt.

#### Scenario: Draw three
- **WHEN** a player opens Deal on a pile, chooses Just me and 3, and deals
- **THEN** three cards from the top of the pile are in their hand

#### Scenario: Deal to one player
- **WHEN** a player deals 2 to Sally only
- **THEN** Sally's hand gets 2 cards and no one else's changes

#### Scenario: Not enough cards
- **WHEN** a player deals 5 to each of three players from a pile of 7
- **THEN** 7 cards are dealt and the dealer is told the pile ran out after 7 cards
