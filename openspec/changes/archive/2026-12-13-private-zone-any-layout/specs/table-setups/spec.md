## MODIFIED Requirements

### Requirement: Setups include players' private cards
A setup SHALL be able to include players' private cards: a per-player zone, a pile by default, in an area named Private, switched on in the setup editor with "Include players' private cards". Other areas SHALL be able to show it with Show zones from other areas. Applying such a setup SHALL pull each seated player's private cards into their own copy, and so SHALL a player sitting down later, guests on a shared phone included; a player without private cards SHALL get an empty one.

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

## ADDED Requirements

### Requirement: Any card layout for private cards
A setup's private-cards zone SHALL be able to use any layout that holds cards (Pile, Spread, Column or Free), chosen in the setup editor; it SHALL stay one per player, dealt nothing and no deck's home. A table whose private-cards zone was changed to such a layout SHALL save as a setup with that layout.

#### Scenario: Save a table with a spread
- **WHEN** the host saves a table whose "Private cards" zone is a Spread as a setup, then applies it
- **THEN** the setup saves without an error, its private zone is a Spread, and each player's private cards show in their own spread
