## Why

A table with several areas (Main, Public, Characters…) saved as a setup comes back with one area, Main, holding every zone. Save table as setup records no areas, the setup format has no place for them, and the setup editor cannot show or edit them, although applying a setup can already rebuild areas from a plan. Each area's per-player choices (which copies it shows, and Show as) are lost too.

## What Changes

- **Setup format:** an optional `areas` list in tab order; each area has a name and the zones it shows, and for a per-seat zone which copies (the viewed player's, every player's, or one seat by position) and whether it shows by player or as zones.
- **Save table as setup** records every area in tab order with its zones, copies and Show as.
- **Apply** rebuilds the areas exactly, copies and Show as included. A zone in no area goes to the first area; a setup without areas still gets one area, Main, with every zone; a seat position beyond the seated players falls back to the viewed player's copy.
- **Setup editor:** an Areas section to add, rename, reorder and remove areas and tick which zones each area shows, with the copies and Show as choices for per-seat zones. New zones join the first area; a zone in no area is flagged.

## Capabilities

### New Capabilities

### Modified Capabilities
- `table-setups`: setups record, carry, apply and edit areas.

## Impact

- shared/src/setups.ts: `areas` in `SetupContentSchema`, `checkSetup`, `recordSetup`, `expandSetup` (plan areas with copies and Show as).
- shared/src/reducer.ts: `applySetup` builds slots with copies (seat position → seat id via the deal order) and Show as.
- client/src/pages/Setups.tsx: Areas section in the setup editor.
- Older setups (no areas) are unchanged.
