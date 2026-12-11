## Context

The Areas row (`.dk-tabs` in DeckTable.tsx) shows a tab per area and scrolls sideways on phones. In Edit mode the area being edited is the one shown, and its editor holds its lock. `areaMove { area, index }` exists and is checked by the area lock (AREA_EDIT), and RenameAreaSheet already sends it.

## Goals / Non-Goals

**Goals:** move the edited area's tab without opening a sheet.

**Non-Goals:** dragging tabs; moving areas other than the one being edited; a sheet listing every area.

## Decisions

- **Where.** In Edit mode only, and only for the area the player is editing: a ‹ button just before its tab and a › button just after it, both inside the tab row. They are small (about 32 px wide, at least 40 px tall to tap), labelled "Move <name> left" and "Move <name> right" for screen readers.
- **At the ends.** ‹ is disabled for the first area and › for the last. With a single area, neither shows.
- **Keeping it in view.** After a move, the row scrolls the edited tab into view (`scrollIntoView({ inline: 'nearest' })`) so repeated taps keep working on a phone.
- **Same action.** Each tap sends `areaMove` with index ±1. The server's checks, the log line and the edit notice stay as they are.
- **Label.** "Rename or remove area" becomes "Rename, move or remove area".

## Risks / Trade-offs

- **The row gets wider in Edit mode** → only two small buttons are added, and the row already scrolls sideways.
