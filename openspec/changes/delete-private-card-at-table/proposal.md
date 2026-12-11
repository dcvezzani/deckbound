## Why

A player can delete one of their private cards only from the Decks area. At a table where the card is out, they have to leave the table to get rid of it. Full view already offers Edit card and Clone card on one's own private card; Delete card belongs beside them.

## What Changes

- Full view's ring gains **Delete card** on the viewer's own private card, after Clone card. It closes the ring.
- Delete card asks first, naming every table the card is on: "Delete "No touchie" from your private cards? It leaves every table it's on: Test 2, Xxx."
- Once confirmed, the card is removed from the private deck and from every table it is on (the existing private-deck delete). Cancelling changes nothing.
- Full view moves to the next card in the zone, or closes when none is left.
- Other players never see Delete card on someone else's private card.

## Capabilities

### New Capabilities

### Modified Capabilities

- `private-cards`: the owner can delete a private card from full view at a table.

## Impact

- `client/src/deck/dial.ts`: `'delete'` action ("Delete card") after `'clone'` on one's own private card; in `closesRing`.
- `client/src/deck/CardInfo.tsx`: handles delete via `DELETE /api/private-deck/cards/:id`, confirm, retry with `?confirm=1`, then steps full view on.
- No server changes: `privateDelete` already returns the tables and removes the card everywhere via `deckDefs`.
- Tests: dial unit test, e2e.
