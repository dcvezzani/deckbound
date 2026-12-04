# Design

## Context

Columns render as `.dk-col` with `.dk-cslot` slots stacked downward. The scrub already hit-tests and magnifies along the vertical axis (`cardAt`, `fisheye`). `focusOnLift` returns early for columns, so the magnification is cleared on lift. `focusCard` (full view to table) only looks for `.dk-row.placed`, and only `CardRowView` re-applies a resting focus after a render.

## Goals / Non-Goals

**Goals:** the same resting focus and full-view sync for columns as for rows, reusing the same `focus` state.

**Non-Goals:** telescoping a column's layout (spacing stays as it is); changing column scrubbing or run drags.

## Decisions

- **One focus model for both axes.** `focus { zone, h, x, y }` already stores a point relative to the zone's row element. For a column the element is the `.dk-col`, and the point is the middle of the card's visible strip vertically (`y`), with `x` at the column's middle. `fisheye` already measures by axis, so re-applying uses the same call.
- **Find the element by axis.** `focusCard` looks for the zone's `.dk-row.placed` or `.dk-col`, and the slot as `.dk-slot` or `.dk-cslot`; it computes `y = slot.top - col.top + min(slot.height, card height) / 2` for a column.
- **Columns re-apply after renders.** The column body gets a ref and a layout effect calling `refreshFocus(zone.id, el)`, the same as rows, so selections, flips and new cards keep the rest state.
- **Alternative considered:** a separate column focus state (rejected: the press-outside clearing, full-view sync and refresh logic are identical).

## Risks / Trade-offs

- [A magnified card near the bottom of a long column overlaps the next zone below] -> the same is true of rows today; the column's stacking is isolated, so it never covers overlays.
