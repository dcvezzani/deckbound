## Context

An area is `{ id, name, slots }`. A per-player slot is a group id (the viewed copy), `group:*` (every copy) or `group:seatId` (one copy). `areaItems` (client/src/deck/store.ts) turns each per-player slot into a `group` item and merges runs of them into a `players` block (`PlayersBlock`), so per-player zones never reach `zoneRuns`, which handles compact runs, overlapped groups and new rows for ordinary zones.

## Goals / Non-Goals

**Goals:** a per-area, per-slot choice between By player and As zones; As zones get every ordinary zone behaviour.

**Non-Goals:** saving areas in setups (they are not saved today); a per-area choice for shared zones; changing how By player rows look.

## Decisions

- **Data.** `Area.asZones?: string[]`: the area's slots drawn as zones (missing or empty = all By player, so old tables are unchanged). Only per-player slots are listed; a slot leaves the list when it leaves the area.
- **Actions.**
  - `slotShow { area, slot, as: 'players' | 'zones' }`: an area edit (in `AREA_EDIT`, `editAreas` = `[area]`). Fails if the slot is not a per-player slot of the area. Logged ("Dave shows P1 as zones in Main").
  - `slotAdd` and `zoneAdd` take `as?: 'zones'` for a per-player zone.
  - `zonesMove` to another area: a moved slot that was As zones in the source is As zones in the destination (unless the destination already showed its group, which keeps its own choice). `slotRemove`, zone removal and area removal drop the entries.
- **Projection.** `asZones` passes to the view with the area.
- **Drawing.** In `areaItems`, an As zones slot pushes one `zone` item per shown copy (same slot) instead of a `group`, so `zoneRuns` treats them as ordinary zones: overlap, compact runs and new rows. Titles: the viewed copy shows the zone's name; pinned and every-player copies show "Sally's P1" (`zoneTitle`).
- **Editing.** For an every-player slot As zones, the per-zone edit buttons show on the first copy only (they act on the slot). Zone selection (`zoneSel`) picks the slot from any copy's header.
- **UI.**
  - Add zone sheet, with One per player ticked: "Show here: By player / As zones" (`#dk-zs`).
  - Show zones from other areas, next to the copies choice: "Show as" (`#dk-ss`), applying to the per-player zones picked.
  - Zone edit sheet, opened from a per-player slot: "In <area>: Show as" (`#dk-es`); saving sends `slotShow` when it changed. The sheet state carries the slot (`{ kind: 'zoneEdit', zone, slot }`).

## Risks / Trade-offs

- Every-player copies As zones can be many zones (7 zones × 6 players); that's the editor's choice, and By player stays the default.
- A viewed copy As zones changes with the side being shown, as in a player row; its title doesn't name the player, since the side shown is already marked by the player chips.
