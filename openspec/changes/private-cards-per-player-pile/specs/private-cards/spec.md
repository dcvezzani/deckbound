## MODIFIED Requirements

### Requirement: Pulling private cards onto a table
A seated player SHALL be able to pull their private deck onto the table they are at, only when they choose to or when a setup that includes players' private cards is applied. The first pull at a table without such a setup SHALL add a "Private" area showing a per-player pile zone, "Private cards", by player; each player's cards SHALL arrive in their own copy, the deck's home. A player SHALL NOT pull in their private deck twice at one table.

#### Scenario: Dave pulls their cards in
- **WHEN** Dave chooses Pull in my private cards
- **THEN** the table gains the "Private" area showing Dave's "Private cards" pile holding their cards, and the log reads "Dave pulled in private cards (3 cards)"

#### Scenario: Not by default
- **WHEN** Dave joins a table
- **THEN** none of their private cards are on it until they pull them in

### Requirement: Removing private cards from a table
The owner SHALL be able to remove their private cards from a table, and the host SHALL be able to remove any player's. Removing SHALL take every card of that private deck off the table and leave the deck itself unchanged; the player's private pile SHALL stay, empty. A player's private cards SHALL stay on the table when they leave it.

#### Scenario: The host clears a departed player's cards
- **WHEN** Dave has left and the host chooses Remove Dave's private cards
- **THEN** all of Dave's private cards leave the table and the log reads "Alex removed Dave's private cards from the table"

#### Scenario: Cards stay when the owner leaves
- **WHEN** Dave leaves the table with their "Yes" card on the Table zone
- **THEN** the card stays where it is

### Requirement: Pull private cards in from the Areas row
While a seated player's private cards are not on the table, the Areas row SHALL show "+ Private cards" after the area tabs. Tapping it SHALL pull their private cards in and switch to the "Private" area, after which the entry SHALL go away. When the player has no private cards yet, tapping it SHALL open the card maker at the table, and saving the first card SHALL pull it in.

#### Scenario: One tap
- **WHEN** Dave, who has three private cards, taps "+ Private cards"
- **THEN** their cards arrive in the "Private" area, Dave sees that area, and "+ Private cards" is gone

#### Scenario: No cards yet
- **WHEN** Sam, who has no private cards, taps "+ Private cards", makes a "Wait" card and saves
- **THEN** the "Wait" card arrives in Sam's pile in the "Private" area

#### Scenario: Spectators
- **WHEN** Kim watches the table
- **THEN** there is no "+ Private cards"

## ADDED Requirements

### Requirement: Showing private piles per player
Because the private piles are one per-player zone, any area SHALL be able to show them as the copy of the player whose side is shown, every player's copy, or one player's copy, like any per-player zone.

#### Scenario: Only my own in Main
- **WHEN** Main shows "Private cards" as the copy of the player whose side is shown, and Dave and Bill each look at their own side
- **THEN** Dave sees only his private pile in Main and Bill sees only his, while the Private area shows both

### Requirement: Pulling in later stays a choice
At a table whose private pile was made by a player pulling in, players who join later SHALL NOT have their private cards pulled in automatically; that SHALL happen only when the applied setup includes players' private cards.

#### Scenario: Kim joins a plain table
- **WHEN** Kim joins a table where Dave pulled his private cards in, with no setup
- **THEN** Kim has an empty private pile until she pulls her cards in

### Requirement: Older private piles
At a table that still has private piles named after players ("Dave's cards"), the next pull of private cards there SHALL move each seated owner's cards into their own copy of the per-player pile, in the same order, and remove the named piles.

#### Scenario: An old table
- **WHEN** a table has "Dave's cards" holding three cards and Bill pulls his cards in
- **THEN** Dave's three cards are in Dave's "Private cards" pile in the same order, "Dave's cards" is gone, and Bill's cards are in Bill's pile
