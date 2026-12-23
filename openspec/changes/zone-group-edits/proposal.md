## Why

Tables often have runs of similar zones (seven tableau columns, four foundations). Making, restyling or tidying them is one zone at a time: each copy is added and set up by hand, each setting changed in each Edit sheet, and leftover empty zones removed one by one.

## What Changes

- **Duplicate** in the zone selection bar (Edit mode, one or more zones): each selected zone gets an empty copy right after it in the area, with its kind and every setting (and a free zone's height, lock and card positions), named with the next free number ("Pyramid 2"). A per-player zone stays per-player with the same copies shown. One log line, one Undo.
- **Edit…** in the zone selection bar (two or more zones): one sheet with the settings every selected zone has (width, new row, compact, colour, face on arrival; overlap when all are columns; drop spot when all are spreads or columns; snap, lock height and snap to card positions when all are free). A setting the zones disagree on shows Mixed and is left alone unless changed. **Kind** can be set for all (a warning when free zones would lose their layouts; refused, naming the zones, when a zone must be empty and is not). **Name as** renames them "Tableau 1", "Tableau 2", … in board order. One-per-player stays one zone at a time. One log line ("Dave edited 4 zones"), one Undo.
- **Remove empty zones** in Edit mode, for the area being edited: removes its zones that hold no cards (every copy, for a per-player zone), never text or counter zones nor a deck's home pile; a confirm lists them first, noting any also shown in another area (removing takes them off the table). One Undo.

## Capabilities

### New Capabilities

### Modified Capabilities

- `table-areas`: duplicating zones, editing zones together, removing empty zones.

## Impact

- `shared/src/table.ts`: `zonesDuplicate`, `zonesEdit`, `zonesRemoveEmpty` actions (area edits, undoable).
- `shared/src/reducer.ts`: the three cases; zone copy shared with `zoneAdd` (zone-library).
- `client/src/deck/DeckTable.tsx`: selection bar buttons, the Edit together sheet, Remove empty zones button and confirm.
- Unit and e2e tests.
