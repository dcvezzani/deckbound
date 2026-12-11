## ADDED Requirements

### Requirement: Setups include players' private cards
A setup SHALL be able to include players' private cards: a per-player pile in an area named Private, switched on in the setup editor with "Include players' private cards". Other areas SHALL be able to show the pile with Show zones from other areas, like any per-player zone. Applying such a setup SHALL pull in each seated player's private cards into their own pile, and so SHALL a player sitting down later; guests on a shared phone included; a player without private cards SHALL get an empty pile.

#### Scenario: Apply with private cards
- **WHEN** the host applies a setup that includes players' private cards to a table where Dave and Sam have private cards
- **THEN** the Private area shows Dave's pile holding Dave's private cards and Sam's holding Sam's, without either tapping "+ Private cards"

#### Scenario: A remote player joins later
- **WHEN** Kim joins the table after such a setup was applied
- **THEN** Kim's private pile appears in the Private area holding Kim's private cards, without Kim tapping anything

#### Scenario: A guest on the shared phone
- **WHEN** the host adds a guest Jo on their phone after such a setup was applied
- **THEN** Jo's private pile appears holding Jo's private cards (a new guest's starter card), and a card Jo makes later lands in Jo's pile

#### Scenario: Shown in another area
- **WHEN** the setup's Main area also shows every player's private pile
- **THEN** after applying, Main shows Dave's and Sam's private piles too

### Requirement: Saving a table with private cards
Saving a table as a setup SHALL NOT record private decks as deck slots. When private cards are pulled in, the setup SHALL include players' private cards, with the Private area and any other area that shows the private piles.

#### Scenario: No broken slot
- **WHEN** the host saves a table where Dave's private cards are pulled in
- **THEN** the draft has no "Dave's cards" deck slot, and "Include players' private cards" is on
