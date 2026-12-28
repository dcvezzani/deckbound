## ADDED Requirements

### Requirement: Flying cards show their real backs
A card flying between places SHALL show the back set for that card or its deck whenever it shows a back, whether it starts on screen or at a stand-in (a player's chip, an area's tab). The generic striped back SHALL appear only for a card with no back image.

#### Scenario: Gather from other hands
- **WHEN** Dave gathers all Loot cards into the Loot pile and some were in Juventa's hand
- **THEN** Dave sees those cards fly from Juventa's chip showing the Loot deck's back

#### Scenario: Deal to another player
- **WHEN** Dave deals from Loot to Juventa
- **THEN** Dave sees the cards fly to Juventa's chip showing the Loot deck's back

### Requirement: Card flight look
Each player's Card flights setting SHALL decide how flying cards look on their screen. With Landing look (the default), a card SHALL fly as it will look to that player where it lands. With Flip mid-flight, a card SHALL start as it looked where it was (its back when starting from a stand-in) and flip halfway to its landing look. Reduced motion SHALL keep cards from flying, as before.

#### Scenario: Landing look into a face-down pile
- **WHEN** Dave, with Landing look, gathers his face-up hand cards into the face-down Loot pile
- **THEN** every card flies showing the Loot back

#### Scenario: Flip mid-flight into a face-down pile
- **WHEN** Dave, with Flip mid-flight, gathers his face-up hand cards into the face-down Loot pile
- **THEN** each card starts face up and flips to the Loot back halfway

#### Scenario: Drawing into one's hand
- **WHEN** Dave, with either look, draws a card from the face-down Loot pile into his hand
- **THEN** the card ends its flight showing its face
