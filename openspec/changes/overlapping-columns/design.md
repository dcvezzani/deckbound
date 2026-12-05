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
- **Layout.** The group takes the full row. Card width: 64 px on a phone (larger than compact 34 px), 80 px from 900 px wide. Column lefts come from `telescopeLayout(n, groupWidth, cardW, null)`: even steps, as a spread at rest; the layout never changes for a scrub (a relayout on lift squeezed neighbours to slivers and covered their headers). Each column is absolutely placed with increasing z-order so it covers the right part of the one before it.
- **Header strip and scrub.** Headers sit in their own strip above the cards (about 28 px), each across its column's strip, above every column, so they are never covered; each header is also its column's drop target. A press on a header, or a sideways start on the group's space without a card, scrubs until lift in two modes. *Pick*: the finger's x picks the column by the strips measured when the press began; the header is marked, the column rises above its neighbours (`ogFront`) magnified around its top card (`focusCard` without resting), and that card shows in the loupe; earlier columns' rest steps back. *Column*: sliding down into the cards (a vertical move past the column line) scrubs that column as any column scrub does (cardAt, fisheye, loupe), with the column still in front so its magnified cards show whole; back up onto the headers, or a sideways move past the pull distance, returns to picking. The scrub only looks: it never paints; there is no drag out of it.
- **Bigger views without growth.** Bigger views come from the column scrub's magnification (CSS scale, no layout change) with the column in front, so the group never grows while scrubbing or resting.
- **Rest.** Lifting in column mode keeps the column's `focus` (that card magnified with its neighbours), and a column holding the focus is drawn in front, until a press outside it. Lifting in pick mode rests the picked column the same way on its top card (`focusCard`), as a spread rests on the card lifted on; an empty column has no card to rest on. A press on a card is an ordinary column press, so painting works as in any column; an ordinary card scrub in a group column also brings it in front.
- **Drop targets.** Each column carries `data-t="zone:<id>"` and spans from below the header strip to the bottom of the group in its strip, and its header carries the same target, so a release on a column's visible strip, its header or below a short cascade targets that column; the topmost column under the finger wins, which is the one seen. Hover highlight, quick drop at the end, the column's own lens and cancel work unchanged. Starting a drag clears any column brought in front.
- **Cards.** A press on a card goes to the column whose visible strip it hits; from there the existing column code runs unchanged (scrub, paint, pull, full view, drops, lens).

## Risks / Trade-offs

- [Narrow visible strips at rest] -> 64 px cards with seven columns leave about 46 px per column, enough for the corner index and a press; tests measure it.
- [A very long column] -> the floor stops the cascade tightening; the column then grows a little, which is rare and predictable.
- [More layout code in DeckTable] -> isolated in one group component and the pure `telescopeLayout` / cascade-step helpers, unit tested.

- **Scrolling and editing (after first use on a phone).** The group's empty space allows vertical panning (`touch-action: pan-y`): a vertical start there scrolls the board, a sideways start begins the free scrub, and the header strip (`touch-action: none`) scrubs whichever way it starts. While the area is edited, the group draws as ordinary columns so the edit buttons fit.
- **Stacking around the column in front (after phone use).** With a column in front (scrubbed, picked or resting), columns to its left keep increasing z-order and columns to its right decrease away from it, as cards around a spread's card in focus. Magnified column cards grow from their top-left corner, so they stay below the header strip. A lift over the header strip rests the column on its top card whatever the scrub did before.
