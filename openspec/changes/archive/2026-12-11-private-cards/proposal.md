## Why

Players often want to say something at the table with a card: a quick "Yes", "No", "Wait", a colour to claim, a short rule reminder to hand to someone. Making a whole deck for that is heavy, and decks are loaded by the host for everyone. A small personal set of message cards, made in seconds, that a player brings to any table when they want it, fills that gap.

## What Changes

- **A private deck per player:** every player has at most one private deck, tied to their player identity, kept across sessions and usable at any table. It lives in the existing Decks area as its own section, "My private cards".
- **Card maker:** private cards are made with a simple maker in the existing card tools: an optional text area and an optional colour block, each full or half the card's height (text always above the block); black or white text; the player picks the block's colour. Every private card has a black border with white padding.
- **Management:** New, Edit, Clone (copy a card to make a variant) and Delete. Saving is immediate (no draft). Reorder and replacing the whole deck come later.
- **Marked as private:** the card's lower-right corner, where cards show "3/3", shows the owner's name and "1/N" (its place in the deck).
- **Pull in when wanted:** at a table, the owner chooses "Pull in my private cards". The first time anyone does, the table gets a shared area "Private cards"; each player's cards arrive in their own pile there ("Dave's cards"), which is the deck's home.
- **Live:** creating, editing or deleting private cards updates every table where they are pulled in, at once, without moving the cards that are out. New cards arrive in the owner's pile; deleted cards leave the table.
- **Anyone can handle them:** on a table, private cards behave like any other card: move, flip, rotate, point, take, gather ("Gather Dave's cards here").
- **Only the owner edits them**, also from a card's full view at the table.
- **Removing them:** the owner can remove their private cards from a table, and the host can remove anyone's. The cards stay on the table when their owner leaves.

## Capabilities

### New Capabilities
- `private-cards`: the private deck, its card maker and management, pulling it onto tables, live updates, marking, removal.

### Modified Capabilities

## Impact

- server/src/db.ts: a migration adding `decks.kind` (`'standard' | 'private'`), with at most one private deck per owner.
- server/src/decks.ts: get-or-create the private deck; card ops that save at once (new, edit, clone, delete); listing excludes it from the ordinary decks lists; on save, push the new definitions to every live table that has it pulled in.
- shared/src/cards.ts: `CardDef.custom?` (text, text size, ink, block colour and size); the private-card corner mark.
- shared/src/table.ts and reducer: `TableDeck.ownerId?` and `private?`; a system action that replaces a deck's definitions in place (adds instances for new cards to its home, removes instances of deleted ones); `pullPrivate` (owner) creates the "Private cards" area and the owner's pile; `unloadDeck` allowed to a private deck's owner as well as the host.
- server/src/hub.ts and tables.ts: `table.pullPrivate` message; live updates from decks to tables.
- client: the "My private cards" section and card maker (client/src/pages/Decks.tsx, DeckEditor area), the custom face renderer and corner mark (client/src/components/Card.tsx), Pull in / Remove in the table (deck sheet and table settings), Edit in full view for the owner.
