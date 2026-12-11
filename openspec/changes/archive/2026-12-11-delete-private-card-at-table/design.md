## Context

`privateDelete(playerId, cardId, confirmed)` returns `{confirm: true, tables}` when the card's deck is pulled in at any table and the delete wasn't confirmed; with `?confirm=1` it deletes and `savePrivate` pushes `deckDefs` to every table, whose reducer drops the card. The Decks page already uses this flow. Full view (`CardInfo.tsx`) shows a ring (`dial.ts`) with Edit card and Clone card only on the viewer's own private card.

## Goals / Non-Goals

**Goals:** delete one's own private card from full view at any table where it is out, with a confirm naming the tables.

**Non-Goals:** deleting other kinds of cards; the host deleting another player's private card (the host can still remove the whole deck from the table); undo.

## Decisions

- **Always confirm at a table.** At a table the card is by definition out, so the server always answers with `{confirm, tables}`. The client asks with the table names (the current table included), then sends `?confirm=1`. Asking first is the same rule the Decks page follows.
- **Ring placement.** `'delete'` sits after `'clone'` and is in `closesRing`: it opens a dialog and may remove the card under the ring.
- **After delete.** Full view steps to the next card in the same zone (the previous one when it was last), or closes when the zone is empty, so the deckDefs update never leaves full view on a missing card.
- **Confirm UI.** Use the same `confirm()` dialog as the Decks page for consistency.

## Risks / Trade-offs

- [The deckDefs update can arrive before the client steps on] → full view already tolerates a card vanishing; step on based on the zone order captured before the request.
