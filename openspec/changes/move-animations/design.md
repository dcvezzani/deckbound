## Context

Each table patch may carry `anims: AnimView[]`; `move` and `deal` events list `{ from, to, fromH?, toH }` per card plus the actor. A card the viewer cannot see gets a fresh handle when it moves, and `fromH` links the old one. The client keeps them as `useTable.anims = { id, list }`. `client/src/deck/anims.ts` (`useTableAnims`) plays only `shuffle` (riffle and actor label). The older table page (`client/src/table/anim.ts`) captured card rects by handle before each update and FLIP-animated after commit; that is the model to follow. Cards render with `data-h`; zones with `data-z`; chips with `data-testid="seat-<name>"`; area tabs in `nav[aria-label=Areas]`.

## Goals / Non-Goals

**Goals:** see who moved which card from where to where.

**Non-Goals:** server or protocol changes; animating flips and rotations (unchanged); animating cards inside sheets or the lens.

## Decisions

- **Capture before, play after.** Subscribe to the table store: when `view` changes, record `rect` by handle for every `[data-h]` on the board and dock, plus the rects of zones (`data-z`), chips (`data-seat`) and area tabs (`data-area`). After React commits (layout effect on the new anims id), play each new `move`/`deal` event.
- **Flight.** For each item: start = the card's old rect (by `fromH ?? toH`), else the source stand-in; end = the card's new element (by `toH`), else the destination stand-in. With both present: animate the landed card itself with a `translate` from start to end (FLIP), 600 ms, `cubic-bezier(.2,.8,.2,1)`. When the end is a stand-in (the card left the screen), fly a clone of the card from start to the stand-in, shrinking and fading, in a layer that takes no taps. When the start is a stand-in, the landed card flies in from it.
- **Stand-ins.** A hand that is not on screen → the owner's chip (`[data-seat=<seatId>]`); a zone not in the current area → the tab of an area that shows it (`[data-area=<areaId>]`); none visible → no flight for that item.
- **Batch.** Items start `min(40, 400 / n)` ms apart, so any batch ends within about a second.
- **Who.** For another player's event: one name tag (the seat's name on its color, ink via `inkOn`) that rides with the first card of the batch, and a 900 ms glow on each destination zone (`box-shadow` in the seat color). For one's own events: no tag, no glow.
- **One's own drags.** Skip items whose card the player just dropped: the client already placed it (optimistic), so its old and new rects match closely; any item whose start and end are within 2 px is skipped.
- **Reduced motion.** No translate or clone; glow and name tag at the destination only.
- **Errors.** Missing elements are skipped silently; animations never block taps (`pointer-events: none`) and never change state.

## Risks / Trade-offs

- Capturing every card's rect on each update costs layout reads → only on view changes, a few hundred elements at most; measured once per update.
- Telescoped rows move cards around their neighbours anyway → FLIP covers those shifts too, which also smooths reordering.
