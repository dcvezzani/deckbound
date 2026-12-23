## Context

`FreeBody` renders `openSlots(zone)` as `.dk-fpos` outlines on every render. During a carry, the gestures layer tracks the zone under the finger (`DragInfo.hover`, a `data-t` value) and FreeBody already reads drag state for its preview height and the landing outline. FreeBody receives `edit` (the area is being edited).

## Decisions

- **Show rule:** `edit || carryingOverThisZone`, where the latter is true while a drag is in progress and its hover target is this zone. Computed per screen; nothing is sent to the server or other players.
- **Fade:** the outlines stay mounted only while shown, in a wrapper whose opacity transitions over about 150 ms (fading in on entering). Leaving or dropping removes them (no fade out needed for correctness; a short fade out is a nicety if cheap).
- **Unchanged:** `openSlots`, snapping (`nearestSlot`, `slotSpots`), the landing outline, the Edit sheet's position tools.
- **Tests:** the free-zone-card-positions and zone-library e2e checks that counted `.dk-fpos` at rest switch to counting them in Edit mode (or during a carry where the test is about play). A new e2e checks: none at rest, present while carrying over the zone, none while carrying over another zone, present in Edit mode.

## Risks / Trade-offs

- An empty zone with positions looks blank during play until a card is carried over it; Edit mode shows them.
