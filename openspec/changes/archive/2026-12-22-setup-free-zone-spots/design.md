## Context

`SetupZone` (setups.ts) holds a zone's settings and deal counts (`down`, `up`, `slot`), plus optional fixed deals. `recordSetup` builds it from the table; `expandSetup` turns content into a `Plan` (`zones: PlanZone[]`, deals, targets); `applySetup` (reducer.ts) creates zones with `addZone`, pushes dealt cards with `target(t).cards.push(id)` and never sets `zone.pos`, so free-zone cards render at the default `(0.1, 0.1)`. Free-zone positions are `pos[id] = {x, y}` (x a fraction of the width, y in 190px units, up to `FREE_Y_MAX`), and card order is stacking order (last on top).

## Decisions

- **Data:** `SetupZone.spots?: {x: number; y: number}[]` (x 0..1, y 0..`FREE_Y_MAX`, at most 520 entries), only for free zones; `PlanZone.spots` carries them to the reducer.
- **Recording:** for a free zone, `spots = zone.cards.map(id => pos[id] ?? default)` in card order (bottom to top); for a per-seat zone, from the same sample copy already used for its text. Omitted when the zone has no cards. Rounded to 4 decimals to keep setups small.
- **Applying:** after every card is dealt (random deals, fixed deals, and the "rest"), for each free zone copy: card `i` gets `spots[i]`; beyond the last spot (or with none), card `i` gets the last spot (or `(0.1, 0.1)`) plus `k × (0.03, 0.01)` for the `k`th extra card, x clamped to 1, matching the table's cascade for several dropped cards. Deal order into a zone already puts down cards before up cards, which matches the order the counts were recorded in, so faces line up when the layout was dealt that way.
- **Editor:** when a zone's layout changes from Free, `spots` is deleted (like `drop` for non-row layouts). Spots aren't edited in the editor.
- **Validation:** `checkSetup` ignores spots beyond the zone's dealt count (they are just unused).

## Risks / Trade-offs

- A spot doesn't remember its card's face; a layout mixing face-up and face-down cards in an order other than down-then-up comes back with faces in the counts' order. Fixed deals keep exact faces.
- Setups saved before this change have no spots; the host saves again to capture a layout.
