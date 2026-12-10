## 1. Storage and server

- [x] 1.1 Migration: `decks.kind` and one private deck per owner; get-or-create `privateFor(pid)`; ordinary lists, gallery, sharing, cloning and archiving skip or refuse it (server/src/db.ts, decks.ts)
- [x] 1.2 `CardDef.custom` schema and validation (text and/or block, sizes, ink, colour) (shared/src/cards.ts)
- [x] 1.3 REST card ops: get, new, edit, clone, delete (with the tables where a card is out and a confirm step); each save is a version
- [x] 1.4 Unit tests: one per owner, kept across reconnects, ops, refused for other players, not in the gallery

## 2. Tables

- [x] 2.1 `TableDeck.ownerId` and `private`; `pullPrivate` (the "Private cards" area and the owner's pile, once per player); `table.pullPrivate` message
- [x] 2.2 `deckDefs` system action: replace definitions in place, add new cards to the home pile, remove deleted ones; push it to live tables after each save
- [x] 2.3 `unloadDeck` for a private deck's owner as well as the host; empty pile and area clean-up
- [x] 2.4 Projection: `TableDeckView.private` and `ownerName`
- [x] 2.5 Unit tests: pull in creates the area once, refused twice; live edit keeps cards in place; new and deleted cards; owner and host remove, others refused; cards stay when the owner leaves

## 3. Client

- [x] 3.1 "My private cards" section in Decks with New card, Edit, Clone and Delete
- [x] 3.2 Card maker sheet: text (with size and ink), colour block (with size and colour), live preview
- [x] 3.3 `CustomFace` rendering with the black border and white padding; corner mark "<owner> n/N"
- [x] 3.4 Pull in my private cards and Remove (own, and anyone's for the host) at the table
- [x] 3.5 Edit card in full view for the owner

## 4. Tests

- [x] 4.1 e2e: Dave makes "Yes" and "No" in Decks and clones one; pulls them in at a table; Sam sees the "Private cards" area and "Dave 1/3"; Sam plays one; Dave edits it from full view and Sam sees the new text in place; the host removes Dave's cards
- [x] 4.2 Run `npm test` and `npx playwright test --trace off`
