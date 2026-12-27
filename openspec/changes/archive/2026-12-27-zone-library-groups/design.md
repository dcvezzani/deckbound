## Context

zone-library stores saved zones in `saved_zones (id, owner_id, name, def_json, …)`, `def_json` being one `ZoneDef` (validated by `ZoneDefSchema`). The client builds a definition with `zoneDefOf`, summarises it with `zoneSummary` and adds it with one `zoneAdd` carrying `zoneAddFields(def)`. The zone selection bar (Edit mode) offers ←, →, Move to…, Duplicate, Edit… (2+) and Clear. zone-group-edits' `copyName` numbers a name the table already has ("Pyramid 2").

## Decisions

- **Storage:** `def_json` holds either a `ZoneDef` or `{ zones: ZoneDef[] }` (2 to 100 zones), validated by `SavedDefSchema = ZoneDefSchema | ZoneGroupSchema`. No migration: existing rows are single zones. `SavedZone.def` widens accordingly.
- **Saving:** Save… in the selection bar. With one slot picked it opens the same name field as the Edit sheet's Save to My zones; with more, the zones are taken in the area's order (`zoneDefOf` each) and saved as a group. The name step, the 409 replace confirm and the per-player limit (200 saved entries) are shared.
- **Bar overflow:** Save… joins the bar. When the bar's content is wider than the bar (measured after render; re-checked on resize and when the selection goes from one zone to more), it switches to compact: the count reads "2 selected" and only ←, →, More… and Clear stay; More… holds Move to…, Duplicate, Edit… (2+) and Save….
- **Adding:** `zonesAdd { area, zones: ZoneDef-shaped fields[] (1..100), name }`: for each, the same path as `zoneAdd` with a full definition, appended to the area's end in order; a name already on the table (including ones added earlier in this action) gets `copyName`. Per-player zones use copies `viewed`. One log line "<who> added <name>: N zones". Added to AREA_EDIT (the area) and UNDOABLE; it is a log-rewind state.
- **Listing:** `zoneSummary` for a group: "Group of N zones: <names>" (names truncated after 6 with "…"). The picker's Add button sends `zonesAdd` for a group and `zoneAdd` for a single zone.

## Risks / Trade-offs

- A group saved from a table with per-player zones adds them showing each player's own copy; the area's Show settings can change that afterwards.
- Overlapping columns rely on their neighbours; adding a group keeps their order and settings, so they sit together as saved, after whatever the area already holds.

## As built

- The bar was already wider than a phone before this change (it scrolled sideways), so compact mode moves Edit… and Save… under More… too, not only Move to… and Duplicate. On a desktop-width screen the bar shows every button as before.
- Save… opens a sheet ("Save N zones to My zones", listing the zones) that reuses the Edit sheet's save form; a group's name defaults to "<first>–<last>".
- `copyName` gained a flag so a group's names are numbered as given ("P1" becomes "P1 2"); Duplicate still strips a trailing number first.
- e2e: `barAction(page, name)` in e2e/table-helpers.ts presses a bar action directly or through More…; the move-zone-groups and zone-group-edits tests use it.
