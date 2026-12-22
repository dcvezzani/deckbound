## Context

`Ghost` (DeckTable.tsx) renders `.dk-ghost` (fixed, `filter: drop-shadow(...)`) with `.dk-ghost-peek`, `.dk-ghost-top` and a count `em`. The deck store's `drag.hover` holds the target key under the finger (`zone:<id>`), and `zoneById` on the view gives the layout.

## Decisions

- `Ghost` reads the hovered zone from `drag.hover`; when it is a free zone it adds class `see` (and `data-see` for tests) to `.dk-ghost`.
- CSS: `.dk-ghost { transition: opacity 120ms, filter 120ms }`; `.dk-ghost.see { opacity: 0.45; filter: none }`. Opacity on the container fades the top card, the peeking card and the count together. Reduced motion: no transition.
- Hovering a free zone's lens or edge band is not a free zone (only `zone:<id>`); the in-zone outline already appears exactly then, so the two go together.

## Risks / Trade-offs

- The "Face up" mark on a faded ghost is harder to read over a free zone; the zone's cards matter more there, and the mark is still visible.
