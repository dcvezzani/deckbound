# private-cards Specification

## Purpose

Each player keeps one deck of cards they make themselves (text and/or a colour block) for quick messages. They pull it onto any table when they choose, everyone handles the cards like any other, and the owner's edits update the table live.

## Requirements

### Requirement: One private deck per player
Each player SHALL have at most one private deck, tied to their player identity and kept across sessions. The Decks area SHALL show it in its own section, "My private cards", apart from ordinary decks, and SHALL NOT list it in the public gallery or allow sharing, publishing or cloning it as a deck.

#### Scenario: First visit
- **WHEN** Dave opens Decks for the first time
- **THEN** they see an empty "My private cards" section with a New card button

#### Scenario: Kept across sessions
- **WHEN** Dave makes two private cards, leaves and comes back later under the same player
- **THEN** their two private cards are still in "My private cards"

### Requirement: Private card maker
A private card SHALL be made with a card maker offering an optional text area and an optional colour block, each full or half the card's height. When both are present the text area SHALL be above the colour block. The text SHALL be black or white, chosen by the player, and the player SHALL choose the colour block's colour. Every private card SHALL have a black border with white padding. A card SHALL have text, a colour block, or both.

#### Scenario: A "Yes" card
- **WHEN** Dave makes a card with the text "Yes" (half height, white) over a green colour block (half height) and saves
- **THEN** the card shows "Yes" on the top half above a green bottom half, inside a black border with white padding

#### Scenario: Empty card
- **WHEN** Dave tries to save a card with neither text nor a colour block
- **THEN** saving is refused with a hint to add text or a colour

### Requirement: Managing private cards
The owner SHALL be able to create a new card, edit a card, clone a card (a copy added after it, to make a variant) and delete a card. Changes SHALL save at once, without a draft.

#### Scenario: Clone a card
- **WHEN** Dave clones their "Yes" card
- **THEN** a second card with the same text and colour appears right after it, ready to edit

#### Scenario: Delete a card that is out
- **WHEN** Dave deletes a private card that is pulled in at a table
- **THEN** they are told it is out on a table, and after confirming it is removed from their deck and from that table

### Requirement: Private cards are marked
A private card SHALL show, in its lower-right corner where cards show their copy number, the owner's name and its place in the deck as "1/N".

#### Scenario: Corner mark
- **WHEN** Dave's deck has three cards and their second card is on the table
- **THEN** that card's lower-right corner reads "Dave 2/3"

### Requirement: Pulling private cards onto a table
A seated player SHALL be able to pull their private deck onto the table they are at, only when they choose to. The first time a player does so at a table, the table SHALL gain a shared area named "Private cards"; each player's cards SHALL arrive in their own pile in it, named after them ("Dave's cards"), which is the deck's home. A player SHALL NOT pull in their private deck twice at one table.

#### Scenario: Dave pulls their cards in
- **WHEN** Dave chooses Pull in my private cards
- **THEN** the table gains the "Private cards" area with a pile "Dave's cards" holding their cards, and the log reads "Dave pulled in private cards (3 cards)"

#### Scenario: Not by default
- **WHEN** Dave joins a table
- **THEN** none of their private cards are on it until they pull them in

### Requirement: Private cards update live
While a private deck is pulled in at a table, creating, editing or deleting its cards SHALL update that table at once: edited cards change their face where they lie, new cards arrive in the owner's pile, and deleted cards leave the table. Cards that are out SHALL NOT move because of an edit.

#### Scenario: An edit while out
- **WHEN** Dave's "Wait" card is on the Table zone and Dave edits its text to "Wait for me"
- **THEN** every player sees the card on the Table zone read "Wait for me", in the same place

### Requirement: Anyone handles private cards
On a table, private cards SHALL behave like any other card for every player: they can be moved, flipped, rotated, pointed at, taken and gathered, including "Gather Dave's cards here".

#### Scenario: Sam plays Dave's card
- **WHEN** Dave gives Sam their "Yes" card and Sam plays it onto the Table
- **THEN** it moves like any card and shows Sam's who-played badge to the others

### Requirement: Only the owner edits private cards
Only the owner SHALL be able to edit a private card, in the Decks area or from the card's full view at a table.

#### Scenario: Owner edits from full view
- **WHEN** Dave opens full view on their private card at a table
- **THEN** they see Edit card, which opens the card maker

#### Scenario: Others cannot edit
- **WHEN** Sam opens full view on Dave's private card
- **THEN** there is no Edit card

### Requirement: Removing private cards from a table
The owner SHALL be able to remove their private cards from a table, and the host SHALL be able to remove any player's. Removing SHALL take every card of that private deck off the table and leave the deck itself unchanged. A player's private cards SHALL stay on the table when they leave it.

#### Scenario: The host clears a departed player's cards
- **WHEN** Dave has left and the host chooses Remove Dave's private cards
- **THEN** all of Dave's private cards leave the table and the log reads "Alex removed Dave's private cards from the table"

#### Scenario: Cards stay when the owner leaves
- **WHEN** Dave leaves the table with their "Yes" card on the Table zone
- **THEN** the card stays where it is
