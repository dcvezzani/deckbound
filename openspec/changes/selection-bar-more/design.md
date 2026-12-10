## Context

The selection bar (`dk-selbar` in client/src/deck/DeckTable.tsx) is a flex row with `overflow-x: auto` holding the count, Flip, Rotate, Reverse (one zone), Info (one card), Point, Paint on/off and Clear; Flip, Rotate and Reverse are hidden while a selected card lies in another player's hand or zone (`selInOthers`). Point-out added a small header menu (`ZoneMenu`) that closes on a press outside it.

## Goals / Non-Goals

**Goals:** every selection action reachable on a phone, with the common ones one tap away.

**Non-Goals:** new actions; changing how actions behave; card actions in full view (a separate item).

## Decisions

- **Bar:** count (left, as today), then Info (one card), Point (seated), Clear, More…. Order puts the most used first after the count.
- **Menu:** `SelMore`, a popover anchored above the More… button (right-aligned, so it never leaves the screen), `role="menu"` with `menuitem` buttons Flip, Rotate, Reverse and a `menuitemcheckbox` Paint (aria-checked). Acting items close it; Paint does not. A capture-phase `pointerdown` outside closes it, as `ZoneMenu` does. Escape closes it.
- **Only Paint left:** when `selInOthers` hides Flip, Rotate and Reverse, the bar shows the Paint toggle in More…'s place.
- **No scroll:** the bar keeps `overflow-x: auto` as a safety net, but with five items it fits at 320 px.

## Risks / Trade-offs

- Flip and Rotate take an extra tap → they are less frequent than Point and Clear, and full view may offer them too later.
