## Why

Every area draws per-player zones the same way: in player rows, as compact columns. But the same zones play different roles in different areas. In the area where you lay out your own tableau you want your P1 to P7 drawn as ordinary zones, with their own Kind, Overlap, Compact and Start a new row. In a public area you want everyone's copies by player. Today both areas show player rows.

## What Changes

- Each area chooses, for each per-player zone it shows, **Show as**: **By player** (today's player rows, the default) or **As zones** (drawn like any other zone in the area, using the zone's own settings).
- The choice belongs to the area, not to the zone: the same zone can be By player in one area and As zones in another.
- As zones, the viewed copy is titled with the zone's name. A pinned copy or every player's copies are titled with the player's name ("Sally's P1"), each copy its own zone, in seat order.
- The choice is offered when adding a per-player zone, when showing zones from other areas (next to the copies choice), and in the zone's edit sheet ("In Main: Show as"), which changes only the area being edited.
- Moving zones to another area (Move to…) carries their Show as choice.
- Unchanged: tables already playing keep By player everywhere; setups don't save areas yet, so they don't save this either.

## Capabilities

### Modified Capabilities
- `table-areas`: new requirement for a per-area Show as choice for per-player zones

## Impact

- shared: `Area.asZones?: string[]` (the slots it draws as zones); `as` on `slotAdd` and `zoneAdd`; a `slotShow` action (area edit); `zonesMove`, `slotRemove` and zone removal keep it in step; the projection passes it on.
- client: `areaItems` draws As zones slots as zone items (so overlap, compact and rows apply); Show as choices in the add, show-from-other-areas and edit sheets.
- Tests: reducer (set, clear, carried by a move, cleaned on removal); e2e on a phone.
