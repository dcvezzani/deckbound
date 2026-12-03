# Proposal

## Why

An area can only show a per-player zone (one copy per seat, such as Bank) as the copy of whoever's side is being viewed. Players also want an area showing every player's copy at once, or one particular player's copy, with each player's zones kept together and easy to tell apart. Separately, adding several similar zones is slow because the Add zone sheet closes and clears after each one.

## What Changes

- When adding a per-player zone to an area, or showing one from another area, the editor chooses which copies the area shows: the copy of the player whose side is being viewed (today's behavior), every player's copy, or one chosen player's copy.
- "Every player's copy" appears as one block in the area: one row per player in seat order, each with that player's color strip and name, each its own drop target.
- A single player's copy, pinned in an area, carries that player's color strip and is titled with their name ("Sally's Bank").
- The Add zone sheet stays open after adding, keeping its name, kind and options, so similar zones can be added one after another; it closes with Done or Close.

## Capabilities

### New Capabilities

(none)

### Modified Capabilities

- `table-areas`: "Areas" and "Editing an area's zones" change for the choice of copies and the Add zone sheet; new requirements for showing every player's copies and telling players' zones apart.

## Impact

- `shared/src/table.ts`, `shared/src/reducer.ts`, `shared/src/visibility.ts`: area slots gain two forms (all copies of a group; one seat's copy); `zoneAdd` and `slotAdd` take the choice; slot bookkeeping (pruning, locks, removal, reordering) understands the forms.
- `client/src/deck/store.ts`, `client/src/deck/DeckTable.tsx`, `client/src/deck/deck.css`: resolving slots to zones, the grouped block with color strips, the choice in the Add zone and Show-a-zone sheets, the Add zone sheet staying open.
- Setups: the coming areas-in-setups work will need to save and apply these slot forms (not in this change).
- Tests: reducer tests for the slot forms and pruning when a seat goes away; e2e scenarios for an area showing every player's Bank with drops into Sally's row, and for adding two zones without reopening the sheet.
