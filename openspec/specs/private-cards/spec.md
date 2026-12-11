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
Only the owner SHALL be able to edit or clone a private card, in the Decks area or from the card's full view at a table.

#### Scenario: Owner edits from full view
- **WHEN** Dave opens full view on their private card at a table
- **THEN** they see Edit card, which opens the card maker

#### Scenario: Others cannot edit
- **WHEN** Sam opens full view on Dave's private card
- **THEN** there is no Edit card and no Clone card

### Requirement: Removing private cards from a table
The owner SHALL be able to remove their private cards from a table, and the host SHALL be able to remove any player's. Removing SHALL take every card of that private deck off the table and leave the deck itself unchanged. A player's private cards SHALL stay on the table when they leave it.

#### Scenario: The host clears a departed player's cards
- **WHEN** Dave has left and the host chooses Remove Dave's private cards
- **THEN** all of Dave's private cards leave the table and the log reads "Alex removed Dave's private cards from the table"

#### Scenario: Cards stay when the owner leaves
- **WHEN** Dave leaves the table with their "Yes" card on the Table zone
- **THEN** the card stays where it is

### Requirement: Private card text keeps line breaks
A private card's text SHALL keep the line breaks the player types, up to 4 lines, wherever the card is drawn (on the table, in the maker's preview, in full view and in Decks). It SHALL be sized to fit by its longest line and its number of lines. Where the text names the card (the log, the screen-reader label), a line break SHALL read as a space.

#### Scenario: Two lines
- **WHEN** Dave types "No", a line break and "touchie" and saves
- **THEN** the card, its preview and its full view show "No" above "touchie", larger than "No touchie" would be on one line, and the log names the card "No touchie"

#### Scenario: Too many lines
- **WHEN** Dave tries to type a fifth line
- **THEN** the maker keeps the text to 4 lines

### Requirement: Pull private cards in from the Areas row
While a seated player's private cards are not on the table, the Areas row SHALL show "+ Private cards" after the area tabs. Tapping it SHALL pull their private cards in and switch to the "Private cards" area, after which the entry SHALL go away. When the player has no private cards yet, tapping it SHALL open the card maker at the table, and saving the first card SHALL pull it in.

#### Scenario: One tap
- **WHEN** Dave, who has three private cards, taps "+ Private cards"
- **THEN** their cards arrive in the "Private cards" area, Dave sees that area, and "+ Private cards" is gone

#### Scenario: No cards yet
- **WHEN** Sam, who has no private cards, taps "+ Private cards", makes a "Wait" card and saves
- **THEN** the "Wait" card arrives in Sam's pile in the "Private cards" area

#### Scenario: Spectators
- **WHEN** Kim watches the table
- **THEN** there is no "+ Private cards"

### Requirement: Pick a colour from a card
The card maker SHALL offer "Pick from a card", which lets the player choose a deck, scrub through its cards that have images, and press on a card to take a colour for the colour block, with a magnifier showing the exact spot while pressing. The decks SHALL be the current table's decks first (when the maker is opened at a table), then the player's own decks and the built-in decks. Taking a colour SHALL set the colour block to it, turning the block on if it was off.

#### Scenario: Match a card's colour
- **WHEN** Dave opens Pick from a card, chooses a deck, scrubs to a card and lifts their finger on its red border
- **THEN** the maker's colour block turns that red and the preview shows it

#### Scenario: At a table
- **WHEN** Dave edits a private card from full view at a table
- **THEN** Pick from a card lists the table's zones first, then the table's decks

### Requirement: Clone a private card from the table
On the owner's own private card, full view SHALL offer Clone card, which opens the card maker filled with that card's design. Saving SHALL add a new private card, leave the original unchanged, and put the new card in the owner's private pile at the table. Closing the maker without saving SHALL create nothing.

#### Scenario: A variant
- **WHEN** Dave opens full view on their "No touchie" card, chooses Clone card, changes the text to "Yes touchie" and saves
- **THEN** Dave's private pile at the table holds both "No touchie" and "Yes touchie", and his private cards in Decks list both

#### Scenario: Changed their mind
- **WHEN** Dave chooses Clone card and closes the maker without saving
- **THEN** no new card is made

### Requirement: Pick a colour from a card on the table
When the card maker is opened at a table, Pick from a card SHALL list, before the decks, one entry per zone holding cards with images whose faces the player can see, and choosing one SHALL scrub through just those cards. Cards the player cannot see the face of SHALL NOT be offered.

#### Scenario: A card on the Table
- **WHEN** a card with an image lies face up on the Table and Dave opens Pick from a card from full view
- **THEN** "Table" is listed under On the table, and choosing it shows that card to sample

#### Scenario: Hidden cards stay hidden
- **WHEN** the Draw pile is face down and Sam holds cards in his hand
- **THEN** Dave's list offers neither Draw nor Sam's hand
