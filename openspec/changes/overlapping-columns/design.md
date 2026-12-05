## Context

- Areas already draw runs of zones specially: `zoneRuns` (client/src/deck/store.ts) gathers consecutive compact zones into a `.dk-compact-run`, and player rows have their own grid. Overlapped columns are one more kind of run.
- `telescopeLayout(n, width, itemW, focus)` spaces any items across a width with the focus and its neighbours wide; the fisheye magnifies with CSS `scale`, which does not change layout.
- Column gestures: a press on a card scrubs up and down or is pulled sideways to drag (gestures.ts). Column headers (`.dk-zh`) ignore horizontal movement today.

## Goals / Non-Goals

**Goals:** bigger, readable column cards on a phone; the header strip as the one place for sideways scrubbing; every existing column behaviour unchanged.

**Non-Goals:** one zone holding several stacks (rejected: every action, the log, undo and setups would need to learn stacks); overlap inside by-player rows; a lens that picks among the group's columns (each column keeps its own lens; revisit if targeting proves hard).

## Decisions

- **Data: a zone flag.** `Zone.overlap?: true` (column zones only), carried like `compact` through `zoneAdd`/`zoneUpdate`, the view and setups. The server ignores it on other layouts.
- **Grouping: a run kind.** `zoneRuns` gains `{ kind: 'overlap', items }` for two or more consecutive `overlap` columns not split by `newRow`. A lone overlap column draws as a plain column.
- **Layout.** The group takes the full row. Card width: 64 px on a phone (larger than compact 34 px), 80 px from 900 px wide. Column lefts come from `telescopeLayout(n, groupWidth, cardW, focus)`: at rest, even steps; while scrubbing or resting, the focus and neighbours widen. Each column is absolutely placed with increasing z-order so it covers the right part of the one before it.
- **Header strip.** Headers sit in one strip above the cards, about 28 px tall, each at its column's left. A press on the strip that slides sideways scrubs the group: the focus is the column whose header strip is under the finger (hit-tested by visible strip, as `cardAt` does for rows). Taps on headers keep doing nothing new; edit controls stay in Edit mode.
- **Opened column: bigger cards, tighter cascade.** The focused column scales its cards (up to about 1.4) and recomputes its cascade step so that `step * (n - 1) + cardH` stays at the rest height, with a floor of about 0.22 card width (the corner index). Done with real sizes on that column (not CSS scale), so its strip widens in the layout and hit tests stay right.
- **Rest.** Like rows and columns: the group keeps its last focus after lift, stored in `focus` (zone = the group's first zone id, h = the focused column's zone id), cleared by a press outside the group.
- **Cards.** A press on a card goes to the column whose visible strip it hits; from there the existing column code runs unchanged (scrub, paint, pull, full view, drops, lens).

## Risks / Trade-offs

- [Narrow visible strips at rest] -> 64 px cards with seven columns leave about 46 px per column, enough for the corner index and a press; tests measure it.
- [A very long column] -> the floor stops the cascade tightening; the column then grows a little, which is rare and predictable.
- [More layout code in DeckTable] -> isolated in one group component and the pure `telescopeLayout` / cascade-step helpers, unit tested.
