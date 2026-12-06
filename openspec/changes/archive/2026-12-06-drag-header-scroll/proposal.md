## Why

With the players and areas folded away, a dragged card cannot reach zones scrolled off the top of the board (the foundations of a solitaire table, for one): the drag targets that scroll the board and open the area map are placed from the Areas tabs, so with the tabs hidden none of them appear, not even the bottom scroll edge. Even with the tabs shown, the scroll-up edge is only the thin tab strip; the title row above it, where the finger naturally goes, does nothing.

## What Changes

- The drag targets are placed from the header's top line whether or not the players and areas are shown, so scrolling up and down and the Area map corners work with the header folded.
- While carrying cards, the header's top line (the title row) is part of the top edge too, as the area tabs already are: holding there scrolls the board up, and its left and right ends are Area map corners. Its buttons cannot be pressed mid-drag, so nothing is lost. The player chips between them stay drop targets.
- Unchanged: the bottom edge scrolls down; a hold in a corner opens the area map.

## Capabilities

### Modified Capabilities
- `card-handling`: new requirement that the drag edges and corners cover the header and work with it folded

## Impact

- client: `DragAids` in client/src/deck/DeckTable.tsx measures from the header (`.dk-top`) instead of the Areas tabs.
- Tests: e2e on a phone with the header folded: a card dragged up from a column scrolls the board and lands in a zone above; the corner opens the area map.
