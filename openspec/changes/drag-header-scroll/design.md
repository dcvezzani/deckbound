## Context

`DragAids` (client/src/deck/DeckTable.tsx) draws the drag targets while carrying cards: two `corner` targets and an `edge:up` strip spanning from the top of the Areas tabs (`.dk-tabs`) to the board's top, and an `edge:down` strip at the board's bottom. It returns nothing when `.dk-tabs` is missing, which is the case when the header fold (`headerHidden`) hides the players and areas. `dragMove` scrolls the board while the hover key is `edge:up` / `edge:down`.

## Goals / Non-Goals

**Goals:** the drag targets work with the header folded; the top edge covers the whole header.

**Non-Goals:** scrolling from inside the board's edges; pinning zones in view.

## Decisions

- **Measure from the header.** `DragAids` no longer needs `.dk-tabs`. It draws one band of top targets per strip: the header's top line (`.dk-top`, always present; down to the board when the tabs are folded) and, when shown, the area tabs down to the board. Each band has corners `cw` wide at its ends and `edge:up` between them; the band next to the board keeps the 20px overlap into it.
- **Chips uncovered.** The player chips (seat drop targets) sit between the two bands and stay droppable.
- **Header covered.** The targets are fixed overlays above the header (as today over the tabs), so the header's buttons sit under them only while carrying cards.
- **Bottom edge** no longer depends on the tabs; it shows whenever a drag is on.

## Risks / Trade-offs

- The corners grow taller with the header shown (they span the title row too); they stay at the ends, clear of the middle where the finger goes to scroll.
