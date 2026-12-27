## Context

- Tapping a pile opens its actions sheet (`PileSheet`, which has Gather all cards here). Tapping a spread, column or free zone's header opens `ZoneMenu` (client/src/deck/points.tsx), which holds only Point out; an overlapped group's header strip opens the same menu per column. Tapping one's own hand header folds the hand.
- The selection (`useDeck.sel`, items of `{zone, h}`) survives scrolling, area tabs, swipes and the map; tapping a player chip clears it.
- A drop builds one `move` in gestures.ts `endDrag`: `cards: d.hs`, `faces: landingFaces(...)`, for a free zone `positions` from the outlines shown, for a pile the server's `pileStackOrder` keeps a group's top card on top. Dropping the selection clears it.

## Decisions

- **ZoneSheet:** `PileSheet` is renamed `ZoneSheet` and gates each button by layout (the table in the proposal; Shuffle off for free zones; Draw, Deal, Turn over, Flip top card, Top card info and the "pull the top card up" line only for piles; counters and text only Point out). The store's sheet kind `pile` becomes `zone`; `onPile` gestures open it unchanged. A zone header's click (outside Edit mode, not a spectator, not one's own hand) and an overlapped column's header click once in front call `setSheet({kind:'zone', zone})` in place of toggling the menu. `ZoneMenu`, its state and `.dk-zmenu` styles are removed. The server already accepts these actions on any layout.

- **One shared builder:** `selectionMove(view, hs, zoneId)` in gestures.ts returns the `move` a drop of `hs` on the zone (not on a lens or a chosen insertion point) would send: `faces` from `landingFaces` as if hovering `zone:<id>` unturned; for a free zone, `positions` for the first open card positions (`openSlots`, in their order), any further cards cascading from the zone's top-left like the server's default. The selection's handles are taken in selection order, as a drag of the selection carries them.
- **The item:** `MoveHere` renders "Move N selected card(s) here" when `sel` is non-empty, the player is not a spectator, and some selected card is not in the zone. It goes first in `ZoneSheet`'s actions. On success: `clearSel()`, `markDropped(hs)`, close the sheet, set the hint seen.
- **Hand:** no item (its header folds it); dragging to one's hand from the toolbar stays the way.
- **The hint:** a line above the selection toolbar, `role="note"`, with a × (`aria-label="Close hint"`), shown while `sel` is non-empty and `localStorage['dk-hint-move-here']` is unset. × or a successful Move here sets the key.

## Risks / Trade-offs

- Discoverability rests on the one-time hint.
- A free zone with no open positions stacks the cards in a cascade at its top-left (the server's default) rather than in the outlines a drag would show.

## As built

- The overlapped headers' separate menu state (`ogMenu`, `closeOgMenu` and the 400 ms reopen guard) went with `ZoneMenu`; a tap on the front column's header calls `setSheet({kind:'zone'})`.
- `selectionHs(sel, cardsIn)` in handling.ts gives the selection in drag order and is now used by `dragSet` too; `selectionMove` in gestures.ts builds the move.
- Select all on a non-pile zone adds the zone's cards to the selection without opening the pile lens.
- The hint sits fixed just above the selection toolbar (measured like the Align panel) so the hand never moves. e2e players mark it seen by default (`newPlayer(..., { hints: true })` shows it).
