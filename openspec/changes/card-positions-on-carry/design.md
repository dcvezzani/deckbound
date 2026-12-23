## Context

`FreeBody` renders `openSlots(zone)` as `.dk-fpos` outlines on every render. During a carry, the gestures layer tracks the zone under the finger (`DragInfo.hover`, a `data-t` value) and FreeBody already reads drag state for its preview height and the landing outline. FreeBody receives `edit` (the area is being edited).

## Decisions

- **Show rule:** `edit || carryingOverThisZone`, where the latter is true while a drag is in progress and its hover target is this zone. Computed per screen; nothing is sent to the server or other players.
- **Fade:** the outlines stay mounted only while shown, in a wrapper whose opacity transitions over about 150 ms (fading in on entering). Leaving or dropping removes them (no fade out needed for correctness; a short fade out is a nicety if cheap).
- **Unchanged:** `openSlots`, snapping (`nearestSlot`, `slotSpots`), the landing outline, the Edit sheet's position tools.
- **Tests:** the free-zone-card-positions e2e now measures outlines in Edit mode (relative to the zone) and checks: none at rest, all open ones while carrying over Pyramid, none while carrying over Row. The zone-library e2e checks them in Edit mode and hidden after Done. No separate new spec file was needed.

## Risks / Trade-offs

- An empty zone with positions looks blank during play until a card is carried over it; Edit mode shows them.
