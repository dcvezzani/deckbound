## Why

My zones saves one zone at a time. Many tables use a set of zones that belong together, such as seven overlapping columns P1 to P7 on one line. Rebuilding such a set on a new table means adding and setting up each zone by hand, or saving and adding seven entries one by one.

## What Changes

- **Save…** in the zone selection bar (Edit mode): with two or more zones selected, saves them to My zones as a group (each zone's full definition, in board order, no cards); with one, saves that zone as today. A name already used asks before replacing. If the bar no longer fits on one line on a phone, its less-used buttons move into a More… menu.
- My zones and the Zones page list groups with single zones ("Group of 7 zones: P1, P2, …"); they are renamed and deleted the same way, private, and independent copies.
- Add zone's From My zones adds a group's zones in order at the end of the area being edited, empty, with their settings (per-player zones show each player's own copy). A name the table already has gets the next free number, as Duplicate does ("P1 2"). One log line, one Undo, one state for going back in the log.

## Capabilities

### New Capabilities

### Modified Capabilities

- `zone-library`: saving and adding zone groups.

## Impact

- `shared/src/table.ts`: a saved definition is one zone or `{ zones: ZoneDef[] }`; a `zonesAdd` action.
- `shared/src/reducer.ts`: `zonesAdd` (area edit, undoable).
- `server/src/zones.ts`: accept and validate group definitions.
- `client/src/lib/zoneDef.ts`, `client/src/deck/DeckTable.tsx`, `client/src/pages/Zones.tsx`: Save… in the bar, group listing and adding.
- Unit, server and e2e tests.
