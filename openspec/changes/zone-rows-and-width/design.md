## Context

- `.dk-zones` is a wrapping flex container; each `.dk-zone` gets its size from its kind in CSS (`flex: 1 1 100%`, piles `0 0 auto`, columns `1 1 30%`, compact `0 0 auto`). `zone.newRow` and `zone.width` (always present in the view, defaulted by `defaultZoneWidth`: piles and columns fit, others full) are never read by the deck table.
- Player rows (`.dk-players` / `.dk-player-zones`) already use their own grid with 4 px gaps, and fit seven compact columns.

## Decisions

- **New row as a flex line break.** Before a zone with `newRow`, render a zero-height break element (`flex-basis: 100%`) in `.dk-zones`. No change to the zone's own size; a zone that already starts a line is unaffected.
- **Width as classes.** `w-fit` -> `flex: 0 0 auto`; `w-half` -> `flex: 0 0 calc(50% - gap/2)`; `w-full` -> `flex: 1 1 100%`. Kind-based rules move under these classes. Compact keeps forcing `0 0 auto` (small cards, only their room), as the spec says.
- **Tight gaps between compact neighbours.** `.dk-zones` keeps a 10 px row gap but a 0 column gap; each zone gets a 10 px left margin, and a compact zone that follows a compact zone gets 4 px instead. The first zone of each line needs no margin: use a negative start margin on the container (or `gap` only between non-compact pairs) so lines stay flush with the gutter.
- **Player rows untouched.** The row block (`kind: 'players'`) is one item in `.dk-zones` (full row); new row and width of the zones inside it do not apply within the grid.

## Risks

- Non-compact columns shrink from a third of the row to their own width. That matches the spec ("take only the room they need") and lets more fit; the layout test covers it.
- Flush line starts with margins: verified by the e2e measuring that P1 starts at the gutter and P7 ends inside the board.
