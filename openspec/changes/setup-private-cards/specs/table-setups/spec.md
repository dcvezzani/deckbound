## ADDED Requirements

### Requirement: Setups say where private cards go
A setup SHALL be able to name one of its zones, per-player or shared, as where players' private cards go, chosen in the setup editor ("Private cards go to"); by default they go to each player's own pile in the "Private cards" area. Applying a setup SHALL NOT pull in anyone's private cards. Saving a table SHALL NOT record private decks as deck slots or their automatic piles as zones, and SHALL record the zone holding pulled-in private cards as where they go.

#### Scenario: Save a table with private cards in a per-player zone
- **WHEN** the host saves a table where Dave's private cards sit in his copy of a per-player zone "Private cards"
- **THEN** the draft has no "Dave's cards" deck slot, and "Private cards go to" names the per-player zone "Private cards"

#### Scenario: Nothing pulled in by applying
- **WHEN** the host applies a setup that names a zone for private cards
- **THEN** that zone is empty for everyone until a player pulls in their private cards
