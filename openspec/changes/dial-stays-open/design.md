## Context

CardDial.tsx opens the ring when a press on full view's Select button slides past OPEN_PX; while that press lasts, `dial(x, y)` sets the focus from the finger's direction from the ring's centre (after DEAD_PX). On release the ring stays open, but the layer's pointerdown only closes it when the press lands outside the buttons, and nothing handles a later slide. `act` closes the ring and then calls `onAct`.

## Goals / Non-Goals

**Goals:** repeat an action without reopening; dial as often as wanted; keep taps working.

**Non-Goals:** changing which actions are offered or their order; desktop keyboard navigation of the ring (arrow keys) beyond what exists.

## Decisions

- **Which actions close.** `closesRing(a)` is true for `select`, `edit` and `clone` (they hand over to the selection or the card maker); every other action leaves the ring open and focused.
- **Re-dialling.** The layer handles pointerdown anywhere inside the ring's disc (`insideRing(p, ring)`: within `r + 56` px of the centre, covering the buttons at their largest), buttons included: it records the press and captures the pointer. Once the finger moves 8 px, the press becomes a dial: `dial()` runs with `moved` already true (no dead zone from an opening point, only the centre's DEAD_PX), and the click that the browser would fire on the button under the release is swallowed. A press that doesn't move is left alone, so the button's or centre's click acts as before. A press outside the disc closes the ring.
- **Focus by key.** The ring stores the focused action's key as well as its index; when `actions` changes (Flip turns a card face down and Peek appears), the index is recomputed from the key, falling back to the nearest slot when that action is gone. The slots are re-laid for the new count.
- **Full view's own gestures stay out.** The layer already stops pointer events from reaching full view (swipes, taps); that stays.

## Risks / Trade-offs

- **A tap meant for a button that drifts 8 px becomes a dial** → it still focuses that button (the finger is over it), and tapping the centre does it; 8 px is the usual tap slop.
- **Actions shifting under the finger after a Flip** → focus follows the action by key, so the focused one stays the same even if its slot moves.
