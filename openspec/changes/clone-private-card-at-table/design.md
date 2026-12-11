## Context

Full view's ring (dial.ts, CardInfo.tsx) offers Edit card on the viewer's own private card (`canEdit`: a custom face in a private deck owned by the viewer). It opens PrivateCardMaker with the card's face, saving with `savePrivateCard(face, id)`. On the server, any new card saved to a private deck (`privateNew`) is pushed to every table the deck is pulled in at by `deckDefs`, which puts fresh cards in the owner's private pile.

## Goals / Non-Goals

**Goals:** a variant of a private card made in one step from the table; the original untouched.

**Non-Goals:** cloning cards that aren't private; cloning several selected cards at once; a server change.

## Decisions

- **A ring action, not a Details button.** Edit card lives in the ring, so Clone card sits next to it (`clone` after `edit` in the ring's fixed order, same condition). The ring already fits seven actions.
- **The copy is made on Save.** Clone card opens the maker with the card's face as `initial` and title "Clone card"; Save calls `savePrivateCard(face)` without an id, so it's a plain new card. Nothing is written before Save, so closing makes nothing. The server's existing clone endpoint isn't used: it would create the copy first and need undoing on Cancel.
- **Where it lands.** `deckDefs` puts the new card at the end of the owner's private pile. Full view stays on the original card; the player sees the pile's count go up behind it.
- **Errors.** The 100-card limit (`TOO_MANY`) comes back from the save and shows in the maker's hint, as for New card in Decks.

## Risks / Trade-offs

- **The ring grows by one on the owner's private cards** (up to Select, Flip, Rotate, Point, Show, Edit card, Clone card on a face-down card in hand) → the ring's geometry takes any number of slots; the unit test covers the order.
