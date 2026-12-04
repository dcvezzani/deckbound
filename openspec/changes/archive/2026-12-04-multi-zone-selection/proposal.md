# Proposal

## Why

A selection belongs to one zone, so gathering cards spread over several zones (a card from each column, a few from the hand and one from the table) takes one drag per zone. Players want to pick cards anywhere and move them all with one drag.

## What Changes

- **BREAKING** A selection can hold cards from several zones. Tapping a card in another zone adds it instead of starting over, on the table and in full view. Clear still empties the selection.
- The selection toolbar says how many cards are selected and, when they come from more than one zone, from how many ("4 selected in 3 zones").
- Dragging a selected card carries every selected card, from every zone, and drops them in one move (one undo step). Dragging an unselected card still carries only that card (or a column run) and leaves the selection alone.
- In the target, the cards are grouped by source zone in the order the player first picked from each zone, each zone keeping its own order. Cards played out of a hand onto the table go face up; the others keep their face, per card.
- Every player whose hand or per-player zone loses cards in such a drag gets their own notice, and the log stays as private as today.
- Flip and Rotate act on every selected card. Reverse is offered only while the selection is in one zone. Flip, Rotate and Reverse stay hidden while any selected card is in another player's hand or per-player zone.
- Paint adds or erases only in the zone being scrubbed; picks in other zones stay. Switching areas keeps the selection.

## Capabilities

### New Capabilities

### Modified Capabilities
- `card-handling`: selection spans zones; dragging carries the whole selection.
- `card-info`: selecting in full view adds to a selection from other zones instead of starting over.
- `table-play`: the selection toolbar counts zones and limits Reverse to one zone; taking from several players' zones in one move notifies each of them.

## Impact

- Client: `client/src/deck/store.ts` (selection model), `gestures.ts` (`toggleCard`, paint, `dragSet`, `endDrag`), `handling.ts` (`dragSet`), `DeckTable.tsx` (toolbar, ghost count), `CardInfo.tsx` (count).
- Shared/server: `shared/src/reducer.ts` (`move` with per-card face; per-owner take notices in `logMove`), `shared/src/table.ts` (action shape).
- Tests: reducer unit tests for mixed-source moves; handling tests for the drag order; e2e for a multi-zone drag.
