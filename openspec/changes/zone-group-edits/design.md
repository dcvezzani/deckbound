## Context

In Edit mode, tapping zone headers selects zones (`zoneSel`, as slots) and a bar offers earlier/later, Move to and Move to area (`zonesMove`, one undoable action). Single-zone settings go through `zoneUpdate`, `zoneHeight` and `zoneSlots`; `zoneAdd` accepts a whole zone definition (zone-library); `zoneRemove` removes one zone (moving cards, rehoming decks). Area edits require holding the area's edit lock (`AREA_EDIT`). `zoneUpdate` and `zoneRemove` are not undoable; `zonesMove`, `zoneHeight` and `zoneSlots` are.

## Decisions

- **Actions** (all area edits, all in UNDOABLE, each one log line):
  - `zonesDuplicate {area, slots}` (area slots, as the selection holds them, so a per-player slot's copies choice carries over): for each zone in board order, a copy via the same path as `zoneAdd` with a full definition (settings, `h`, `lockH`, `slots`, `slotSnap`, `text`), placed right after the original's slot in the area; per-player copies use the original's copies choice and Show as. Name: base name with any trailing " N" stripped, then the smallest N ≥ 2 not taken by a zone on the table. Log: "duplicated Pyramid" or "duplicated 3 zones".
  - `zonesEdit {area, slots, set: {...}, kind?, nameAs?, heights?}`: `set` holds only changed shared settings (width, newRow, compact, color, face, overlap, drop, snap, lockH, slotSnap; null clears where `zoneUpdate` allows). Kind is checked first for every zone (empty-only kinds refuse with `ZONE_NOT_EMPTY` naming the zones; nothing changes); then applied per zone as `zoneUpdate` would (real change only, keep-spots-on-zone-save). `nameAs` names zones "<nameAs> 1…n" in board order. Locking height uses the zone's current `h`, or 1 when it has none (the client sends each locked zone's shown height, as the single-zone sheet does). Log: "edited N zones".
  - `zonesRemoveEmpty {area, zones: id[]}`: the client sends the list it confirmed; the reducer re-checks each (no cards in any copy, not text/counters, not a deck home) and removes those still empty, skipping the rest. Log: "removed N empty zones from Main" (or the single name).
- **Client:** the selection bar gains Duplicate (1+ zones) and Edit… (2+). The Edit together sheet computes each shared setting's value across the selection (one value or Mixed; a select gets a "Mixed" option, a checkbox shows indeterminate), and only changed fields are sent. Kind change shows the warning line live; the refusal comes back as the action's error. The area's edit banner gains "Remove empty zones", opening a confirm sheet listing the zones and, for each also shown in another area, "also in Area 2".
- **Undo:** each action is one step, restoring zones, areas and cards as before (undo restores a whole-table snapshot).
- **As built:** colour is accepted by `zonesEdit` but not offered in the sheet, matching the single-zone Edit sheet, which has no colour field. The sheet also refuses Counters or Text up front (Save disabled, naming the zones), as well as the server.

## Risks / Trade-offs

- Changing kind for many zones is powerful; the warning and one-step Undo cover mistakes.
- Duplicate names use the whole table, so a copy in one area never clashes with a zone in another.
