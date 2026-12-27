## Why

Selected cards can only be moved by dragging them. When the destination is far down a long area, or in another area, the drag has to scroll or hold over tabs the whole way, which is slow and error-prone on a phone. The selection already survives scrolling and changing areas, so a player can get to the destination first; there is just no way to send the selection there once they arrive.

## What Changes

- **One actions sheet for every zone.** Tapping a pile already opens a full actions sheet, but tapping any other zone's name opens a small popup with only Point out, which can cover cards. Every zone's name now opens the same sheet (the pile sheet, generalised); the popup goes. Actions by kind of zone: all get Point out; piles, spreads, columns and free zones get Show (hidden cards), Select all, Gather all cards here (and per deck), All face up and All face down; piles, spreads and columns get Shuffle; only piles get Draw, Deal, Turn over, Flip top card and Top card info; counter and text zones get only Point out. An overlapped column opens its sheet on a tap once it is in front. The own hand's header opens nothing; spectators get a sheet only for a pile (Top card info).
- While cards are selected, the actions sheet of a pile, spread, column or free zone offers **Move N selected cards here** ("Move 1 selected card here"). It is not offered on a zone that already holds every selected card, nor to spectators.
- Choosing it moves the whole selection, from every zone it is in, to that zone as one move, placed as a drop would place it (a group on a pile keeps its top card on top, spreads and columns add at the end, a free zone uses its open card positions, the zone's Face on arrival applies). One log line, one Undo; the selection clears and the player stays where they are.
- The first time a player selects cards, a small hint above the selection toolbar says "Tap a zone's name to move them there". It closes with × or once the player uses Move selected cards here, and is not shown again on that browser.

## Capabilities

### New Capabilities

### Modified Capabilities

- `card-handling`: moving the selection to a zone from its actions sheet; a one-time hint.
- `table-play`: every zone opens an actions sheet; actions by kind of zone; Point out a zone uses the sheet.

## Impact

- `client/src/deck/DeckTable.tsx`: `PileSheet` becomes `ZoneSheet` (actions gated by layout), opened by zone headers and overlapped headers; Move selected cards here in it; the hint above the selection toolbar.
- `client/src/deck/points.tsx`: `ZoneMenu` removed.
- `client/src/deck/store.ts`: the `pile` sheet kind becomes `zone`.
- `client/src/deck/gestures.ts`: share the drop's move-building (faces, free-zone positions) with the new item.
- e2e tests. No server or protocol change: it sends the existing `move` action.
