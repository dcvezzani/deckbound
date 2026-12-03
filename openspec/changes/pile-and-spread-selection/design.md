# Design

## Context

Rows today lay out cards in flex slots that shrink to fit (`.dk-slot`), with magnification applied by `scale` and hit-testing from the unscaled slots (`cardAt` in `client/src/deck/gestures.ts`). The pile fan is a floating row (`PileFan`). The selection toolbar is its own grid row between the board and the hand dock.

## Goals / Non-Goals

**Goals:** precise taps and paints in rows of 50+ cards on a phone; a way to scrub without painting while selecting; no layout shifts from selecting.

**Non-Goals:** changing columns or free zones; telescoping in the drop lens (it already has its own layout).

## Decisions

- **Telescoping is a layout, not a scale.** `telescopeLayout(n, width, cardW, focus)` returns where each card starts and the width of its visible strip, always filling the row exactly: without a focus (or when the cards fit side by side) the steps are even; with a focus, the focus card shows exactly whole and its neighbours (up to 3 on each side, fewer when the row is too crowded for the far cards to stay at least about half their even share) get up to 0.65 × card width, and the far cards share the rest evenly. When even that leaves no room, the row stays evenly spread. Rows measure their width (ResizeObserver) and place every card absolutely from the layout, during a scrub and after it; hit-testing reads the same slot boxes, so what the finger sees is what it hits. Magnification (`scale`) still applies on top for the cards nearest the finger.
- **The row rests as it was on release.** Moving the layout while the finger is on it (re-centring on the finger) slid cards under the finger and felt jumpy, and easing into a different telescoped layout on lift made the row jump after release. So the row's placement (an even spread from `telescopeLayout` with no focus) never changes for a scrub, and on lift the fisheye magnification is simply kept: UI state `focus: { zone, h, x, y }` records the last card and where the finger lifted (relative to the row), and the row re-applies the magnification after any re-render. A press outside the zone clears it; the next scrub's magnification takes over from the finger.
- **One row for every pile.** `PileFan` keeps a single row however big the pile, the same as the drop lens; telescoping and magnification do the work that rows would. (Rows of 13 were tried and dropped: players want viewing and dropping to look the same.)
- **Paint toggle.** UI state `paint: boolean` (default on, reset to on when a new selection starts). The toolbar shows Paint as a pressed toggle. With Paint off, a scrub in the selection's zone telescopes and previews only.
- **Loupe placement.** When a scrub starts, measure the scrubbed zone's rectangle; place the loupe above it if there is more room above, else below, sized to min(150 px wide, the room available).
- **Toolbar in the tabs row.** The bottom tabs and the selection toolbar render in the same fixed-height row; selecting swaps the contents. The open drawer closes when a selection starts.
- **Double tap.** In `tapCard`, a double tap sends `flip` for the pile's top card, or for the tapped card when the player may flip it (not another player's hand), and restores the prior selection. Card info moves to press and hold (`card-full-view`).
- **All face down / up.** Pile sheet buttons send `flipZone` with `face`.

## Risks / Trade-offs

- [Re-centring while moving can feel jumpy] → re-centre only on rest or at the wide region's edge, and animate positions briefly.
- [Paint off may be forgotten] → the toggle is visible in the toolbar whenever there is a selection, and resets on each new selection.
