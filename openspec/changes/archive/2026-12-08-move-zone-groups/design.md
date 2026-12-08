## Context

An area's layout is `area.slots` (slot ids: a shared zone, or a per-player group or one copy of it). `zoneMove` (shared/src/reducer.ts) moves one slot to an index in one area; `EditControls` (client/src/deck/DeckTable.tsx) shows earlier / later / edit / remove on each zone while editing. The area lock (`areaLocks`) gates edits by the areas an action touches.

## Goals / Non-Goals

**Goals:** select zones while editing; step, place and move to another area as one action each.

**Non-Goals:** dragging zones; selecting across areas; arranging hands.

## Decisions

- **Action.** `zonesMove { area, slots: string[], to: { step: -1 | 1 } | { index: number } | { area: string } }` (slots in area order as given by the client; validated as slots of `area`).
  - `step`: remove the picks, keeping their relative order; the gathered group goes in at (index of the first pick) − 1 for earlier, clamped at 0, or so that it ends at (index of the last pick) + 1 for later, clamped at the end; picks not together and already at the edge are just gathered there.
  - `index`: the start of the group among the remaining slots (0 = start, remaining length = end; "before Z" = Z's index among the remaining).
  - `area`: remove the picks from `area`; append to the destination in order, skipping a slot whose group the destination already shows (it keeps its place there). A slot with no other area left still has one (the destination).
- **Locks.** The touched areas are `area` and, for `{ area }`, the destination; the actor must hold `area`'s lock and the destination must not be locked by another player (refused with "Sam is editing Tableau").
- **One step.** One reduce: one log line ("Alex moved 3 zones in Main" / "to Tableau") and one Undo.
- **Selection.** Client-only `useDeck.zoneSel: string[]` (slot ids of the edited area), cleared on leaving edit mode, changing area, or after Move to another area. In edit mode a tap on a zone header (outside its buttons) toggles it; selected zones get a gold outline. A bar (like the card selection bar) shows "N zones selected", ←, →, Move to…, Clear. Move to… is a sheet: To the start, To the end, Before (each unselected zone), and Other areas.

## Risks / Trade-offs

- Header taps in edit mode were inert, so selecting by tapping headers takes nothing away; the per-zone buttons keep working for single moves.
