## Context

`DragAids` (client/src/deck/DeckTable.tsx) draws the drag targets while carrying cards: two `corner` targets and an `edge:up` strip spanning from the top of the Areas tabs (`.dk-tabs`) to the board's top, and an `edge:down` strip at the board's bottom. It returns nothing when `.dk-tabs` is missing, which is the case when the header fold (`headerHidden`) hides the players and areas. `dragMove` scrolls the board while the hover key is `edge:up` / `edge:down`.

## Goals / Non-Goals

**Goals:** the drag targets work with the header folded; the top edge covers the whole header.

**Non-Goals:** scrolling from inside the board's edges; pinning zones in view.

## Decisions

- **Measure from the header.** `DragAids` takes the top from `.dk-top` (the header's top line), always present, instead of `.dk-tabs`. The top targets span from there to the board's top: corners `cw` wide at each end, `edge:up` between them. The corners' height stays the span plus the existing 20px overlap into the board.
- **Header covered.** The targets are fixed overlays above the header (as today over the tabs), so the header's buttons sit under them only while carrying cards.
- **Bottom edge** no longer depends on the tabs; it shows whenever a drag is on.

## Risks / Trade-offs

- The corners grow taller with the header shown (they span the title row too); they stay at the ends, clear of the middle where the finger goes to scroll.
