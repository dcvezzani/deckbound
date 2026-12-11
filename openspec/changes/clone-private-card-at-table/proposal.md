## Why

At a table, a player can edit their own private card from full view but can't make a variant of it ("No touchie" → "Yes touchie") without leaving for the Decks page, cloning there, editing the clone and coming back.

## What Changes

- **Clone card in full view:** on the owner's own private card, full view's ring of actions gains Clone card, next to Edit card.
- **Clone, then edit:** Clone card opens the card maker titled "Clone card", filled with that card's design (text, sizes, colours). Saving adds a new card to the player's private cards, leaving the original as it was; the new card arrives in their private pile at this table (and at any other table their cards are pulled in at), as any new private card does today. Closing the maker without saving creates nothing.
- Others see no Clone card on someone else's private card, as with Edit card.

## Capabilities

### New Capabilities

(none)

### Modified Capabilities

- `private-cards`: the owner can clone a private card from its full view at a table, editing the copy before it is saved.

## Impact

- client/src/deck/dial.ts: a `clone` action ("Clone card") after `edit`, under the same condition.
- client/src/deck/CardInfo.tsx: the ring's `clone` opens PrivateCardMaker with the card's face and saves with `savePrivateCard(face)` (no id, so a new card).
- client/src/components/PrivateCards.tsx: PrivateCardMaker takes an optional `title` ("Clone card").
- No server change: a new private card already arrives in the owner's pile at every table where their cards are pulled in (`deckDefs`), and the 100-card limit already answers with an error the maker shows.
- Tests: dial unit test; e2e cloning from full view.
