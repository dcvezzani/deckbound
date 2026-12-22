## Context

free-zone-arrange stores a card's spot as `pos = {x, y}`: x a fraction of the zone's width, y a fraction of the fixed 190px height (`.dk-free { height: 190px }`), both 0..1 in the schema. The client does all geometry (`freeLayout.ts`) and sends fractions in `move.positions` and `arrangeCards.positions`. Selected cards are lifted by `.dk .card.dk-sel { translate: 0 -8px }`. In a free zone, the zone's card order is the drawing order (later = on top). Undo is single-step: the engine keeps `undo = { actor, at, prev }` for the last undoable action.

## Goals / Non-Goals

**Goals:** selection-as-block alignment to the zone, step moves, layering, no lift in free zones, arrangement-preserving drops, a free zone that grows downwards.

**Non-Goals:** saved groups; growing sideways; rotating a selection as a block.

## Decisions

- **Height unit.** `pos.y` stays "fractions of 190px" but may exceed 1 (schema max raised to 50). Existing tables are unchanged. Zone height in px = `max(190, max over cards of (y × 190 + cardH) + cardH / 2)`, computed on each client from the stored positions and its card height; the card height is the same on every client for a layout, so every player sees the same picture. `freeLayout` converts with `UNIT = 190` for y and `box.w` for x instead of `box.h`.
- **Clamping.** `inside()` keeps x within the width and y ≥ 0 only. While carrying, the preview's spots may extend below the current height; `.dk-free` takes `height: max(computed, lowest outline bottom + spare)` so the zone visibly grows under the outline.
- **Arrangement-preserving drop.** When every carried card comes from the free zone under the finger or from one other free zone, spots are the lead card's landing spot plus each card's offset from the lead card's stored position (in px). Snapping applies to the lead card only and shifts the block. Otherwise the cascade stays.
- **Align to Zone.** `alignToZone(how, spots, box, card)`: compute the block's bounding box in px (left = min x, right = max x + cardW, top/bottom likewise), find the translation to the zone edge or middle (Middle uses the zone's current height), apply it to every card. Sent as `arrangeCards` with `verb: 'aligned'`. A one-card selection uses the same function. Space buttons are disabled with Zone; Each other buttons are disabled with one card.
- **Step moves.** Arrow tap: translate every selected spot by 1px (or half a card when the zone's effective snap includes the grid), clamp, send `arrangeCards` with `verb: 'moved'`. Holding repeats after 400ms every 80ms; each repeat is an action (server-side merging keeps log and undo tidy).
- **Merging moves.** In the reducer, `arrangeCards` with `verb: 'moved'` replaces the last log entry when it is the same actor's "moved N cards in Zone" entry for the same zone made within 10s, and refreshes its time. In `TableEngine.dispatch`, when the incoming action is such a move and `this.undo` holds a move by the same actor in the same zone within the undo window, `prev` is kept (only `at` refreshes), so one Undo returns to before the first nudge. The engine records the kind on `UndoInfo` (`merge?: string`, e.g. `moved:<zoneId>`).
- **Layering.** New action `layerCards { cards, to: 'front' | 'top' | 'bottom' | 'back' }`: all cards in one free zone. Take the selected cards out of `zone.cards` (kept in their order) and reinsert them as one run: at the end (front), at the start (back), just after the last unselected card that was below the highest selected card (top), or just before the first unselected card that was above the lowest selected card (bottom). Logs "brought N cards to the front", "levelled N cards with the top", "levelled N cards with the bottom", "sent N cards to the back" (each "in Zone"). Added to `UNDOABLE`, the turn-confinement list and `RENAME_TOLD`.
- **No lift.** CSS: `.dk-free .card.dk-sel { translate: none }`.
- **Panel layout.** Align to toggle (two radio buttons) at the top; the 3/3/2 align grid; a Move block (arrow pad) and a Layer row (Front, Level top, Level bottom, Back); the snap switches. The panel scrolls if taller than the space above the bar.

## Risks / Trade-offs

- Repeating arrows send many actions; each is small and the server merges their log and undo. A slow connection may lag behind a held arrow; actions are applied in order, so the end state is right.
- Positions below 190px look the same on all devices only if card heights match; a compact zone has smaller cards on every device alike, so this holds.
