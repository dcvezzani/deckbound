## Why

In the Log panel only plays from a player's own hand carry a tag (PLAYED). Moves from other places (a table zone, a pile, several zones at once) are plain lines, so it is easy to miss that "played" means the hand, and moves blend in with rotates, draws and other actions.

## What Changes

- Card-move entries that are not plays get a quieter MOVED tag (outlined, grey), with "×n" when more than one card moved. This covers "moved … from X to Y" and multi-zone moves ("moved … taking from …").
- PLAYED (solid red) stays only for cards from the actor's own hand, and only plays count toward "n this turn".
- "took", "passed", "rearranged their hand" and non-move actions (rotate, flip, draw, …) keep no tag.

## Capabilities

### New Capabilities

### Modified Capabilities
- `table-play`: the Table log tags moves from places other than the hand.

## Impact

- shared/src/table.ts and shared/src/protocol.ts (`moved?: number` on log entries), shared/src/reducer.ts (move logger), server/src/projection.ts (passes it on).
- client/src/deck/DeckTable.tsx (Log panel), client/src/styles.css (tag style).
- Room chat lines are unchanged.
