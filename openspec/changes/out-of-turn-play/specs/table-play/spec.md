## ADDED Requirements

### Requirement: Who played a card
Each card SHALL remember the seat of the player who last moved it into its current zone. Cards in zones other than hands and stacked piles SHALL show a small badge with that player's initials in their seat color, face up or face down. A player SHALL NOT see the badge on cards they placed themselves. Moving a card within its zone SHALL keep its badge; dealing, applying a setup and shuffling SHALL leave cards with no badge.

#### Scenario: Rebuffs are marked
- **WHEN** Sam plays a card onto Table and then Kim plays a card onto Table
- **THEN** Dave sees an "S" badge in Sam's color on Sam's card and a "K" badge in Kim's color on Kim's card

#### Scenario: My own cards are unmarked
- **WHEN** Dave plays a card onto Table
- **THEN** Dave sees no badge on it, and Sam sees a "D" badge in Dave's color

#### Scenario: No badges after a deal
- **WHEN** the host deals cards into a spread zone
- **THEN** none of those cards show a badge
