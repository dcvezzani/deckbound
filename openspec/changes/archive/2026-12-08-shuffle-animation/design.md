## Context

The reducer pushes `{ kind: 'shuffle', actor, zone }` for `shuffle` and for a complete (random) `cut`; the server sends these in every player's patch and the client table store keeps the latest batch as `useTable.anims = { id, list }` (a new id per patch with animations). The old table screen's `useFlip` (client/src/table/anim.ts) handled them; the Deckbound table (client/src/deck/DeckTable.tsx) never reads `anims`. A pile renders its top card (`[data-z] .dk-pile`), a stack edge and a count.

## Goals / Non-Goals

**Goals:** a riffle over a shuffled pile for everyone; the shuffler's name for others; reduced motion; a listener later animations can join.

**Non-Goals:** moves, flips and deals (a later change); a separate cut animation; animating non-pile zones.

## Decisions

- **Listener.** A `useTableAnims(view)` hook in client/src/deck/anims.ts subscribes to `useTable` and runs each fresh batch once (tracking the last `anims.id`), after React commits (`useLayoutEffect` on `anims.id`), dispatching by kind; only `shuffle` is handled now. Batches that arrive while the table is hidden or the zone isn't on screen (another area) are skipped.
- **Overlay.** `riffle(pileEl, opts)` appends a fixed-position layer (`.dk-riffle`, `pointer-events: none`, high z-index below sheets) at the pile's top card rect, with six clones of the top card element (three per half). Each clone runs a Web Animations keyframe track: split (0–150 ms, ±0.55 card width), lean (150–350 ms, ±8° toward the middle), drop back in alternating order with 40 ms stagger (350–600 ms), square (600–700 ms). The layer removes itself on finish (and after 1 s as a fallback). An empty pile (no top card) plays nothing.
- **Name label.** For other players' shuffles: a pill with the actor's name in their seat color (ink chosen for contrast, as the old `inkOn`) above the pile, fading out over ~1.2 s; never for the actor's own shuffle.
- **Reduced motion.** `prefers-reduced-motion: reduce` skips the riffle; the label still shows (fading only).
- **Testing hooks.** The layer has `data-testid="riffle"` and the label `data-testid="anim-actor"`.

## Risks / Trade-offs

- The pile has already changed under the animation; with a face-down pile this is invisible; with a face-up top card the clones show the new top card.
- Rapid repeated shuffles stack layers; each removes itself, so at most a few overlap briefly.
