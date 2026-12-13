# private-cards Specification

## Purpose

Each player keeps one deck of cards they make themselves (text and/or a colour block) for quick messages. They pull it onto any table when they choose, everyone handles the cards like any other, and the owner's edits update the table live.

## Requirements

### Requirement: One private deck per player
Each player SHALL have at most one private deck, tied to their player identity and kept across sessions. The Decks area SHALL show it in its own section, "My private cards", apart from ordinary decks, and SHALL NOT list it in the public gallery or allow sharing, publishing or cloning it as a deck.

#### Scenario: First visit
- **WHEN** Dave opens Decks for the first time
- **THEN** they see a "My private cards" section holding the starter card, with a New card button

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
A seated player SHALL be able to pull their private deck onto the table they are at, only when they choose to or when a setup that includes players' private cards is applied. The first pull at a table without such a setup SHALL add a "Private" area showing a per-player pile zone, "Private cards", by player; each player's cards SHALL arrive in their own copy, the deck's home. A player SHALL NOT pull in their private deck twice at one table.

#### Scenario: Dave pulls their cards in
- **WHEN** Dave chooses Pull in my private cards
- **THEN** the table gains the "Private" area showing Dave's "Private cards" pile holding their cards, and the log reads "Dave pulled in private cards (3 cards)"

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
Only the owner SHALL be able to edit, clone or delete a private card, in the Decks area or from the card's full view at a table.

#### Scenario: Owner edits from full view
- **WHEN** Dave opens full view on their private card at a table
- **THEN** they see Edit card, which opens the card maker

#### Scenario: Others cannot edit
- **WHEN** Sam opens full view on Dave's private card
- **THEN** there is no Edit card, no Clone card and no Delete card

### Requirement: Removing private cards from a table
The owner SHALL be able to remove their private cards from a table, and the host SHALL be able to remove any player's. Removing SHALL take every card of that private deck off the table and leave the deck itself unchanged; the player's private pile SHALL stay, empty. A player's private cards SHALL stay on the table when they leave it.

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

### Requirement: Private cards go to the setup's pile
When the table's applied setup includes players' private cards, a player's private cards SHALL arrive in their own copy of the setup's private pile, which SHALL be the deck's home, whether pulled in by applying the setup or later with "+ Private cards"; no other pile or area SHALL be made for them.

#### Scenario: Making cards later
- **WHEN** Jo, a guest at such a table, makes a new private card
- **THEN** the card arrives in Jo's private pile in the Private area

### Requirement: Private cards and changing seats
A player SHALL NOT have their private cards pulled in twice at one table: returning to their seat SHALL find their cards where they were. When a different player takes a seat whose private pile still holds a departed player's private cards, those cards SHALL leave the table first. A guest's private cards SHALL leave the table when the guest is removed.

#### Scenario: Back to my seat
- **WHEN** Kim leaves and rejoins her seat at a table whose setup includes private cards
- **THEN** Kim's pile holds her private cards once, as before she left

#### Scenario: Someone else takes the seat
- **WHEN** Kim has left and Lee takes Kim's seat
- **THEN** Kim's private cards leave the table and Lee's pile holds Lee's private cards

### Requirement: A starter card
A newly created private deck, for any player including a guest on a shared phone, SHALL hold one starter card that shows the card maker's features: text on two lines, a half-size colour block and white text. It SHALL behave as any private card. A private deck that already exists SHALL NOT gain one.

#### Scenario: Starter card
- **WHEN** Dave opens My private cards for the first time
- **THEN** it holds one card reading "Make it" and "yours" on two lines in white over a half-size colour block, which Dave can edit, clone or delete

#### Scenario: Existing decks untouched
- **WHEN** Sam, who already has three private cards, opens My private cards
- **THEN** Sam still has exactly those three cards

### Requirement: Delete a private card from the table
From full view at a table, the owner SHALL be able to delete their private card with Delete card. They SHALL be asked first, naming every table the card is on. Once confirmed, the card SHALL be removed from their private deck and from every table, and full view SHALL move to the next card in the zone, or close when none is left.

#### Scenario: Delete from full view
- **WHEN** Dave chooses Delete card on their "No touchie" card, which is out on Test 2 and Xxx, and confirms
- **THEN** the card is gone from their private deck and from both tables, and full view shows the next card in the zone

#### Scenario: Cancel the delete
- **WHEN** Dave chooses Delete card and cancels
- **THEN** the card stays in their deck and on every table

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

### Requirement: Private cards leave with a kicked player
When the host kicks a player and chooses to remove their private cards too, every card of that player's private deck SHALL leave the table, as when the host removes them, and the deck itself SHALL be unchanged.

#### Scenario: Kicked with their cards
- **WHEN** the host kicks Bill with "Also remove their private cards" on, while one of Bill's private cards is on the Table zone
- **THEN** that card and the rest of Bill's private cards leave the table
