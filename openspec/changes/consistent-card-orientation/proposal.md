## Why

A card turned on the table (for example upside down, so the other half of a two-colour Wild Item faces the player) shows turned in its zone, the lens, the pile fan and the drag ghost, but upright in the loupe while scrubbing and in full view. The large view then contradicts the card it magnifies: the loupe shows magenta on top while the card on the table has orange on top.

## What Changes

- The loupe (the large card while scrubbing or over the lens) shows the card turned as it lies on the table, scaled to fit its box when the turn makes it wider (90° or 45° turns).
- Full view's whole card and the details thumbnail show it turned too, as large as the screen allows for that turn.
- Every other place a card is drawn in the table session keeps its turn, as today (zones, hand, lens, pile fan, drag ghost); the old table screen's sheets are not used by Deckbound and are left alone.
- **BREAKING (behaviour)**: full view no longer shows a turned card upright.

## Capabilities

### Modified Capabilities
- `card-info`: full view shows the card as turned on the table instead of upright
- `card-handling`: new requirement that a card keeps its turn wherever it is drawn, the loupe included

## Impact

- client: `Loupe` (client/src/deck/DeckTable.tsx) and `FullView` (client/src/deck/CardInfo.tsx) stop passing `upright` and pass a `turnFit` from `fitInBox` (client/src/table/rotation.ts) so a turned card fits; the comments on `upright` and `fitInBox` are updated.
- Tests: client unit test for the fit sizes; e2e on a phone (a card turned 180° and 90° shows turned in the loupe and full view).
