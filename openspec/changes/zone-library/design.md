## Context

Libraries already exist for decks, images and setups: SQLite tables in `server/src/db.ts`, REST routes per module (`server/src/setups.ts`: `/api/setups`), pages under `client/src/pages` with routes in `App.tsx` and links in the Lobby. Zones are created at the table with `zoneAdd` (name, layout, width, newRow, compact, overlap, drop, snap, face, perPlayer, area, copies, as). Free zones gain `h`/`lockH` (free-zone-height) and `slots`/`slotSnap` (free-zone-card-positions); text zones have `text`.

## Decisions

- **Definition:** `ZoneDefSchema` in shared: `{ name, layout, color?, width?, newRow?, compact?, overlap?, drop?, snap?, face?, perPlayer?, text?, h?, lockH?, slots?, slotSnap? }`, validated like the table's fields (slots at most 520, y up to FREE_Y_MAX). Built on the client from the `ZoneView` (positions fall back to the cards' current spots).
- **Storage:** `saved_zones (id, owner_id, name, def_json, created_at, updated_at)`, unique `(owner_id, name)`; at most 200 per player.
- **API:** `GET /api/zones` (own, newest first), `POST /api/zones {name, def, replace?}` (409 `NAME_TAKEN` unless `replace`), `PATCH /api/zones/:id {name}`, `DELETE /api/zones/:id`; owner-only, 404 otherwise.
- **Pulling:** `zoneAdd` gains optional `text`, `h`, `lockH`, `slots`, `slotSnap` (applied only where the layout allows), so a pulled zone is one action and one log line ("Dave added Pyramid"), undone like any zone add. A per-player saved zone is added showing each viewer's own copy (the Add zone default); the area's Show settings can change that afterwards.
- **Client:** Edit sheet button "Save to My zones…" opens a name field in place (on 409, a "Replace Pyramid?" confirm). Add zone sheet: a "New / From My zones" toggle (radio buttons); From My zones lists saved zones (name, kind, summary such as "Free, 28 positions, locked") and an Add button each; the sheet stays open after adding, as it does now. `/zones` page: list with rename (inline field) and delete (confirm); Lobby link "Zones" beside Setups.

## Risks / Trade-offs

- No sharing yet; a gallery and cloning can follow the setups pattern later.
- Saved positions use the same mixed units as spots; layouts keep their shape across widths only as far as spots do.
