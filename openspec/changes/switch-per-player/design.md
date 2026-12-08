## Context

A per-player zone is a group: copies with ids `perPlayerZoneId(group, seatId)` (`<group>:<seat>`), `kind: 'player'`, `seatId`, `group`. An area slot names a shared zone by its id, or a group as `group` (the viewed player's copy), `group:*` (every copy) or `group:<seat>` (one copy); `asZones` lists slots drawn as zones (shared/src/visibility.ts `slotFor`, `slotGroup`). `addZone` (shared/src/reducer.ts) builds a group from a fresh id; `zoneUpdate` applies settings to every copy via `copiesOf`. `ZoneEditSheet` already shows the copies choice and Show as for a per-player slot in the area.

## Goals / Non-Goals

**Goals:** switch an existing zone either way without losing a card or breaking areas that show it.

**Non-Goals:** splitting cards among players on the switch; switching hands; per-copy settings.

## Decisions

- **Action.** `zoneSetPerPlayer { zone, perPlayer: boolean, area?, copies?, as? }`, allowed for the area's editor like other zone edits. Not undoable (like other area edits).
- **Same id both ways.** Made per-player, the shared zone's id becomes the group id, so the copies are `<id>:<seat>` and every area slot that named the zone by id already names the group (the viewed player's copy). Made shared, the zone takes the group id back. Only `group:*` and `group:<seat>` slots need rewriting (to the plain id), with duplicates in one area collapsed and `asZones` entries for them dropped.
- **Shared → per-player.** Copies are cloned from the zone (name, layout, colour, width, new row, compact, overlap, drop, face), in its place in `zoneOrder`. Its cards (and free positions) go to the actor's seat copy; an actor without a seat (should not happen for an editor) puts them in the first seat's copy. In the edited area, the slot becomes `slotFor(copy, copies)` and `as` applies with `showAs`.
- **Per-player → shared.** One zone with the group id, settings from the first copy, cards concatenated by seat order (each copy's order kept), free positions kept. References to removed copy ids elsewhere (a hand view on a copy, lens or pile state on the client) fall away as they do on zone removal.
- **Log.** `${who} made ${name} one per player` / `${who} made ${name} shared`, kind `system` like other area-edit announcements.
- **Sheet.** A checkbox "One per player (each player gets their own)" in `ZoneEditSheet`, hidden for hands. Ticking it on a shared zone shows the copies choice and Show as before saving; Save sends `zoneSetPerPlayer` first, then the usual `zoneUpdate` for other changed fields.

## Risks / Trade-offs

- Gathering on the way back mixes players' cards in one zone; that is the point of a shared zone, and the order makes each player's run visible.
- An occupied seat added later already gets per-player copies through the existing seat-join path; no change.
