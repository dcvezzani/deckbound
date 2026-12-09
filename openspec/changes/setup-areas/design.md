## Context

`SetupContentSchema` (shared/src/setups.ts) has zones (keys `z1…`, `perSeat` for per-player), slots, homes, hands, counters, hand view and draw count, but no areas. `Plan` already has `areas?: { name; zones: string[] }[]` and `applySetup` (shared/src/reducer.ts) builds areas from it (zone keys → slots, unshown zones into the first area), but `expandSetup` never fills it and `recordSetup` never records areas. Table areas hold slots: a shared zone id, a per-player group id (viewed copy), `group:*` (every copy) or `group:<seatId>` (one copy), plus `asZones`. `recordSetup` orders seats from the host (`order`); `applySetup` uses the same `dealOrder` for seat positions.

## Goals / Non-Goals

**Goals:** a table's areas survive save → apply exactly; areas can be built in the setup editor.

**Non-Goals:** area-level settings beyond name, zones, copies and Show as; areas for the old table screen.

## Decisions

- **Format.** `areas?: { name: label; zones: { key; copies?: 'all' | number; as?: 'zones' }[] }[]`, max 12 areas. `copies` only on per-seat zones: `'all'` = every copy, a number = seat position (0 = the host's seat in deal order, as for fixed deals); missing = the viewed copy. `checkSetup`: area zone keys must exist, `copies`/`as` only on per-seat zones, no area name blank, no zone key twice with the same copies in one area.
- **Record.** For each table area in order: each slot mapped to its zone key (via the group or zone id → key map recordSetup already builds); `group:*` → `copies: 'all'`, `group:<seat>` → that seat's index in `order` (a seat not seated is dropped); `asZones` membership → `as: 'zones'`. Areas are always recorded (a one-area table records its one area, keeping its name).
- **Expand.** `Plan.areas` becomes `{ name; zones: { key; copies?: 'all' | number; as?: 'zones' }[] }[]`, copied from the content (missing stays missing).
- **Apply.** Slot per entry: shared key → zone id; per-seat key → group, `group:*` for `'all'`, `perPlayerZoneId(group, dealOrder[n].id)` for a position (missing seat → group). `as` → `showAs`. Duplicate slots in one area are dropped. Unshown zones still go to the first area.
- **Editor.** An "Areas" section after Zones: one card per area with a name field, ↑/↓, Remove (not the last) and a checkbox per zone; a per-seat zone that is ticked shows a copies select (Viewed player / Every player / Seat 1…max) and a Show as select. "+ Add area". A setup without areas shows one implicit "Main" area with every zone ticked until edited, so editing creates the list. New zones are appended to the first area; removing a zone removes it from every area. Zones in no area get a small "in no area" note in the Zones list.

## Risks / Trade-offs

- Seat positions in a setup can point past the player count; they fall back to the viewed copy rather than failing.
- Recording areas for every saved table makes setups slightly larger; harmless.
