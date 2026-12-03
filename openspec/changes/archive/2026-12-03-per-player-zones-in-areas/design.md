# Design

## Context

`Area.slots` holds shared zone ids and per-player group ids (`slotOf`). Copies of a per-player zone have ids `<group>:<seatId>`. The client resolves a group slot to the copy of the viewed seat (`areaZones` in `client/src/deck/store.ts`). Slot bookkeeping lives in `shared/src/reducer.ts` (`placeSlot`, `areasOf`, `pruneAreaRefs`, `editAreas`, `zoneMove` in an area, `slotAdd`/`slotRemove`, `areaRemove`).

## Goals / Non-Goals

**Goals:** the three slot forms end to end; grouped rendering with player colors; the Add zone sheet staying open.

**Non-Goals:** saving slot forms in setups (areas-in-setups); per-copy ordering inside a block other than seat order.

## Decisions

- **Slot encoding.** Keep `slots: string[]` and encode the forms: `<group>` = viewed copy (unchanged), `<group>:*` = every copy, `<group>:<seatId>` = that seat's copy (the copy's own zone id). A helper `parseSlot(slot) -> { kind: 'zone' | 'viewed' | 'all' | 'seat', group?, seatId?, zone? }` is shared by server and client. Alternative: structured slot objects; rejected because it changes stored tables and every slot comparison for little gain.
- **Choice in actions.** `zoneAdd` (with `perPlayer`) and `slotAdd` gain `copies?: 'viewed' | 'all' | <seatId>` (default `viewed`). The slot string is built from it.
- **Same zone twice.** An area may hold `<group>` and `<group>:<seatId>` together (for example the viewed copy plus a pinned copy); exact duplicate slot strings are refused as today.
- **Bookkeeping.** `areasOf` and edit locks treat any slot form of a group as containing every copy of that group. `pruneAreaRefs` drops `<group>:<seatId>` slots whose copy no longer exists (the seat left) and group slots whose group is gone. Removing a zone removes every slot form of it. `slotRemove` removes the exact slot passed by the client (the client sends the slot string, not just the zone).
- **Rendering.** `areaZones` returns items of `{ kind: 'zone', zone }` or `{ kind: 'group', zones }` for `:*`. Group items render one bordered block titled with the zone name, rows per seat with a left strip in the seat color and the seat name; each row is the normal zone renderer with its own `data-z`/`data-t`. Pinned copies render with the strip and "<name>'s <zone>" title.
- **Add zone sheet.** On success the sheet stays open and keeps its fields; a short confirmation ("Added P1") shows inside it. Done closes it.

## Risks / Trade-offs

- [Wide tables make blocks tall] → rows use the row renderer's overlap, and areas scroll.
- [Old clients misread `:*` slots] → only the current client is deployed; unknown forms resolve to nothing rather than failing.
