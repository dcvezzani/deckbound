## Context

- `.dk-zones` is a wrapping flex container; each `.dk-zone` gets its size from its kind in CSS (`flex: 1 1 100%`, piles `0 0 auto`, columns `1 1 30%`, compact `0 0 auto`). `zone.newRow` and `zone.width` (always present in the view, defaulted by `defaultZoneWidth`: piles and columns fit, others full) are never read by the deck table.
- Player rows (`.dk-players` / `.dk-player-zones`) already use their own grid with 4 px gaps, and fit seven compact columns.

## Decisions

- **New row as a flex line break.** Before a zone with `newRow`, render a zero-height break element (`flex-basis: 100%`) in `.dk-zones`. No change to the zone's own size; a zone that already starts a line is unaffected.
- **Width as classes.** `w-fit` -> `flex: 0 0 auto`; `w-half` -> `flex: 0 0 calc(50% - gap/2)`; `w-full` -> `flex: 1 1 100%`. Kind-based rules move under these classes. Compact keeps forcing `0 0 auto` (small cards, only their room), as the spec says.
- **Tight gaps between compact neighbours: runs.** `zoneRuns` (store.ts) gathers two or more consecutive compact zones (not split by a new row) into one `.dk-compact-run`: a wrapping flex item with a 4 px gap that sits beside other zones when it fits and takes its own line otherwise. Inside a run, compact zones use 4 px side padding, as in player rows, so seven are about 44 px each: 7 x 44 + 6 x 4 = 332 px within a 375 px phone's 343 px board. (Margins were considered, but a wrapped line would not start flush with the gutter.)
- **An empty column holds a card's room** (`min-width: var(--card-w)`), so a fitted empty column does not shrink to its label.
- **Player rows untouched.** The row block (`kind: 'players'`) is one item in `.dk-zones` (full row); new row and width of the zones inside it do not apply within the grid.

## Risks

- Non-compact columns shrink from a third of the row to their own width. That matches the spec ("take only the room they need") and lets more fit; the layout test covers it.
- Measured in the e2e: seven compact columns on one line inside the board on a phone, and a new-row zone starting at the gutter.
