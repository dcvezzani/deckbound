## Why

The only way to reuse a zone is a whole setup, and applying one replaces every zone on the table. A player who has built a good zone (a pyramid with its card positions, a styled discard row) has to rebuild it by hand to use it anywhere else.

## What Changes

- **Save to My zones…** in a zone's Edit sheet saves a copy of the zone's definition under a name (default: the zone's name): kind, width, new row, compact, overlap, drop, snap, face, colour, one per player, a text zone's text, and for free zones the height, lock and card positions (a free zone with cards but no positions saves its current spots as positions). No cards are saved. Saving under a name already used offers to replace it.
- A new **Zones** page (beside Setups and Decks) lists the player's saved zones with their kind and a short summary, and lets them rename and delete them. Saved zones are private to the player.
- While editing an area, **+ Add zone** offers **From My zones**: picking a saved zone adds an empty copy to the area with its definition.
- Copies are independent: changing or deleting a saved zone never touches zones at tables, and editing a pulled zone never changes the saved one.

## Capabilities

### New Capabilities

- `zone-library`: saving zones to a personal library, the Zones page, and what a saved zone holds.

### Modified Capabilities

- `table-areas`: Add zone can pull a copy of a saved zone.

## Impact

- `server/src/db.ts`: `saved_zones` table; `server/src/zones.ts`: REST API (`/api/zones`).
- `shared/src`: `SavedZoneSchema` (definition), API types; `zoneAdd` accepts the full definition (height, lock, positions, text).
- `client/src/pages/Zones.tsx` and route `/zones`; Lobby link; Edit sheet "Save to My zones…"; Add zone sheet "From My zones".
- Depends on `free-zone-height` and `free-zone-card-positions`.
- Unit, server and e2e tests.
