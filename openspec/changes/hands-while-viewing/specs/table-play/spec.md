# Spec Delta

## ADDED Requirements

### Requirement: Hand transfers are announced to everyone
Whenever a player moves cards into or out of another player's hand (taking, giving through a chip or the hand row, or drawing from that hand), every participant SHALL see a prominent notice naming who moved how many cards from or to whose hand. The hand owner's notice SHALL name the cards; other notices SHALL name only cards every participant could see.

#### Scenario: Everyone sees a take
- **WHEN** Alex takes one face-down card from Sam's hand into his own while Kim is at the table
- **THEN** Kim sees "Alex took 1 card from Sam's hand", and Sam's notice names the card

#### Scenario: Everyone sees a gift
- **WHEN** Alex drops a card on Sam's hand row
- **THEN** every participant sees a notice that Alex passed a card to Sam
