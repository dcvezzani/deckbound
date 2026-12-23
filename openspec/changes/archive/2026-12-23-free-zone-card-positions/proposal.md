## Why

Rebuilding a free-zone layout (a pyramid, a clock, a cross) means placing every card by eye each time. The table already remembers where cards sit, but not where they belong once they leave, so an emptied zone loses its shape.

## What Changes

- Any free zone can have **card positions**: places where cards belong, kept apart from where cards currently sit.
- The zone's Edit sheet offers "Use current spots as card positions" and "Clear card positions"; each is one undoable log entry.
- Open positions (no card on them) show as faint outlines.
- "Snap to card positions" (on by default when a zone has positions): a carried card whose landing spot comes within about a third of a card of a position lands exactly on it, even on top of a card already there (so positions can hold stacks), and the landing outline shows it first. A group of carried cards goes one card per position: the lead on the nearest, each next card on the next position in the recorded order, the rest fanning out from the last. With no position near, the zone's usual Snap applies.
- Setups carry card positions; cards dealt into such a zone on apply fill the positions first, then saved spots, then fan out.

## Capabilities

### New Capabilities

### Modified Capabilities

- `card-handling`: free zones get card positions, outlines and position snapping.
- `table-setups`: setups carry card positions.

## Impact

- `shared/src/table.ts`: `Zone.slots`, `Zone.slotSnap`; a `zoneSlots` action (undoable); positions dropped when the layout leaves free.
- `shared/src/reducer.ts`, `server/src/projection.ts`, `shared/src/protocol.ts`.
- `shared/src/setups.ts`: `SetupZone.slots`, `slotSnap`; recorded and applied.
- `client/src/deck/freeLayout.ts`: position snapping; `client/src/deck/gestures.ts`; `client/src/deck/DeckTable.tsx` (outlines, Edit sheet buttons and switch).
- Unit and e2e tests.
