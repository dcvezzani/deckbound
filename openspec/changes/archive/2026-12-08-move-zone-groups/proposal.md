## Why

Rearranging an area's layout means moving zones one at a time, one place per tap: moving seven columns two places takes fourteen taps and leaves fourteen log lines and Undo steps. There is also no way to move zones to another area.

## What Changes

- In edit mode, tapping a zone's header selects it (a gold outline); tapping again deselects it. With zones selected, a bar shows the count, the group actions and Clear.
- **Step together**: earlier / later move the selected zones one place as a group, keeping their order; zones not next to each other are first gathered together (at the first pick for earlier, at the last for later).
- **Move to a spot**: Move to… offers the start of the area, its end, or before a chosen zone; the group lands there together in its order.
- **Move to another area**: Move to… also lists the other areas; the group leaves this area and joins the end of the chosen one in its order (a zone already shown there keeps its place there).
- Each group action is one action: one log line and one Undo step.
- Unchanged: the per-zone earlier / later buttons; hands are not arranged; one editor per area.

## Capabilities

### Modified Capabilities
- `table-areas`: new requirement for selecting zones in edit mode and moving them together

## Impact

- shared: a `zonesMove` action (area, slots, and a destination: a place in the area or another area) in the schema and reducer, with the area lock check covering the destination area.
- client: zone selection in edit mode (header taps), the selection bar, the Move to… sheet.
- Tests: reducer (step, gather, place, other area, duplicate slot, locks, one Undo); e2e on a phone.
