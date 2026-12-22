## Context

Free-zone positions are `Zone.pos[id] = {x, y}`: the card's top-left corner as a 0..1 fraction of the zone's `.dk-free` box. The client computes the drop spot from the finger with fixed offsets (`-0.08`, `-0.2`, clamped to 0.92) that don't match the drag ghost, which is drawn at `finger - (32px, 96px)` with `--card-w: 64px`. The reducer cascades several cards by `+0.03, +0.01`. Card sizes in pixels depend on the device, so fractions alone cannot say where a card's right or bottom edge is.

## Goals / Non-Goals

**Goals:** landing where the ghost is drawn, inside the zone; an outline preview; snapping to cards and grid; Align tools; a shared Snap setting following the Drop spot pattern.

**Non-Goals:** rotated-card footprints (sideways cards snap and align by their upright box); aligning to the zone itself; snapping during non-free drops.

## Decisions

- **One pure helper, `freeLayout.ts`**, working in pixels with the zone box and the card size measured from the rendered zone (the first `.dk-fslot` card, or `--card-w` × 1.4 when empty):
  - `landing(ghostRect, box, card, n)` → top-left spots for n cards (cascade as the reducer does), each clamped so the whole card stays inside.
  - `snap(spot, others, box, card, {cards, grid})` → snapped spot plus guide lines. Card snap: compare the dragged card's left/center/right and top/middle/bottom with each other card's, and edge-to-edge (my left = their right, etc.); within 8px, take the closest per axis. Grid: step = card/2, applied per axis only when no card snap on that axis.
  - `align(how, spots, card)` → new spots. Top/Left = min, Bottom/Right = max, Middle/Center = (min+max)/2 on that axis; Space across/down: sort by that axis, keep ends, interpolate evenly between. Ties keep current order.
  Fractions are converted at the edges: `x / box.width`.
- **The ghost is the landing reference.** The drop uses the ghost's top-left (finger − 32, − 96, scaled to the zone's card size by keeping the finger at the same relative point on the card), not new magic offsets.
- **Client sends exact positions.** `move` already takes `pos`; add optional `positions: Record<handle, {x,y}>` so the client sends each card's snapped spot instead of the reducer cascading. The reducer clamps to 0..1 and keeps the old cascade when only `pos` is sent (older clients, other callers).
- **Align is a new action** `arrangeCards { cards, positions }` rather than a semantic `how`: the server can't compute right edges without card size. The client computes with `align()` and sends fractions; the reducer checks every card is in one free zone the actor may rearrange (same rule as `reverseCards`), sets `pos`, and logs "`${who} aligned N cards in ${zone}`". The bar label names the action ("aligned" for all of them, "spaced" for Space).
- **Preview state** lives in the deck store alongside `place`: `freeDrop: { zone, spots, guides, grid } | null`, updated in the drag move handler when hovering a free zone and cleared on drop/cancel. The drop reads the same spots, so preview and landing can't disagree.
- **Snap setting** mirrors Drop spot: `Zone.snap?: 'off' | 'cards' | 'grid'` (missing = Default; 'grid' means Cards and grid), in `zoneAdd`/`zoneEdit` (nullable to clear), `checkSetup` zone schema, and the setup ↔ table copy. Device switches in `snapPrefs.ts` (`deckbound.snapCards` default true, `deckbound.snapGrid` default false), shown in the Align panel and in Settings beside the Drop spot default (so a player can change them without a selection).
- **Align panel** is a small popover anchored to the bar (like the More menu's pages), not a Dial: eight buttons in a 3/3/2 grid plus the two switches. The selection stays after each use.

## Risks / Trade-offs

- Measured card size can differ between players, so the same fractions look slightly different on each screen; alignment stays exact because equal fractions stay equal.
- Clamping inside the zone moves existing behaviour: cards previously at up to 0.92 could overhang; they are not moved until next placed.
- The `move.positions` field adds a second path in the reducer; covered by unit tests for both.
