## Context

zone-library stores saved zones in `saved_zones (id, owner_id, name, def_json, …)`, `def_json` being one `ZoneDef` (validated by `ZoneDefSchema`). The client builds a definition with `zoneDefOf`, summarises it with `zoneSummary` and adds it with one `zoneAdd` carrying `zoneAddFields(def)`. The zone selection bar (Edit mode) offers ←, →, Move to…, Duplicate, Edit… (2+) and Clear. zone-group-edits' `copyName` numbers a name the table already has ("Pyramid 2").

## Decisions

- **Storage:** `def_json` holds either a `ZoneDef` or `{ zones: ZoneDef[] }` (2 to 100 zones), validated by `SavedDefSchema = ZoneDefSchema | ZoneGroupSchema`. No migration: existing rows are single zones. `SavedZone.def` widens accordingly.
- **Saving:** Save… in the selection bar. With one slot picked it opens the same name field as the Edit sheet's Save to My zones; with more, the zones are taken in the area's order (`zoneDefOf` each) and saved as a group. The name step, the 409 replace confirm and the per-player limit (200 saved entries) are shared.
- **Bar overflow:** Save… joins the bar. If the bar would wrap on a phone, Move to… and Duplicate go into a More… menu (measured at 360 px wide); ←, →, Edit…, Save… and Clear stay.
- **Adding:** `zonesAdd { area, zones: ZoneDef-shaped fields[] (1..100), name }`: for each, the same path as `zoneAdd` with a full definition, appended to the area's end in order; a name already on the table (including ones added earlier in this action) gets `copyName`. Per-player zones use copies `viewed`. One log line "<who> added <name>: N zones". Added to AREA_EDIT (the area) and UNDOABLE; it is a log-rewind state.
- **Listing:** `zoneSummary` for a group: "Group of N zones: <names>" (names truncated after 6 with "…"). The picker's Add button sends `zonesAdd` for a group and `zoneAdd` for a single zone.

## Risks / Trade-offs

- A group saved from a table with per-player zones adds them showing each player's own copy; the area's Show settings can change that afterwards.
- Overlapping columns rely on their neighbours; adding a group keeps their order and settings, so they sit together as saved, after whatever the area already holds.
