## Why

On a phone the selection toolbar runs past the screen's edge: with three cards selected, Point is cut off and Paint and Clear are out of sight. The bar scrolls sideways, but nothing shows that it does.

## What Changes

- **The bar keeps the everyday actions:** the count, Info (one card), Point and Clear, and a **More…** button.
- **More… opens a small menu** above the bar with Flip, Rotate, Reverse (one zone only) and Paint (a toggle showing on or off). Choosing Flip, Rotate or Reverse acts and closes the menu; Paint toggles and the menu stays open until a press outside it. The menu offers only what applies (no Flip, Rotate or Reverse while a selected card is in another player's hand or per-player zone; then More… is hidden if nothing is left but Paint, which moves back onto the bar).
- Everything fits on one line on a phone; nothing scrolls.

## Capabilities

### New Capabilities

### Modified Capabilities
- `table-play`: the selected-card toolbar's actions split between the bar and its More menu.

## Impact

- client/src/deck/DeckTable.tsx: the selection bar's buttons; a `SelMore` menu (like the zone header's menu from point-out) with the moved actions.
- client/src/deck/deck.css: the menu above the bar.
- e2e: tests that tap Flip, Rotate, Reverse or Paint in the bar open More… first.
