## ADDED Requirements

### Requirement: Which deck each deal uses
The setup editor SHALL show the deck each zone that deals cards draws from, as a label with one deck slot and a choice with more; a zone that deals nothing SHALL show no deck. With two or more deck slots, the editor SHALL let the setup choose the deck hands are dealt from, the first slot by default. Removing a deck slot SHALL move zones and hands that used it to the first slot.

#### Scenario: One deck
- **WHEN** a setup has one deck slot, Main, and its Table zone deals 1 card face up while its Discard zone deals nothing
- **THEN** the Table zone reads "From: Main" and the Discard zone shows no deck

#### Scenario: Hands from a second deck
- **WHEN** a setup has slots Main and Characters, and its hands deal 5 cards from Characters
- **THEN** applying it gives each player 5 Characters cards, and Main's cards stay in its home zone

#### Scenario: A removed slot
- **WHEN** a zone and the hands deal from Characters and the host removes the Characters slot
- **THEN** both deal from Main, and the setup saves
