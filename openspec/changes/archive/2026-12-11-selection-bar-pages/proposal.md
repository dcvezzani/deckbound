## Why

The More… menu now stays open so an action can be repeated, but it floats over the bottom of the screen and covers the hand: a player rotating a card in their hand can't see the cards beside it, and sometimes not the card itself.

## What Changes

- **The bar is the menu:** the selection toolbar shows the selection's actions itself (Info, Point, Flip, Rotate, Reverse, Paint) instead of opening a floating menu, so nothing covers the cards.
- **More… pages through them:** when the actions don't all fit on one line, the bar shows as many as fit and More… moves to the next page; from the last page it goes back to the first, so it can be tapped round and round. When everything fits, there is no More….
- **Fixed ends:** "N selected" stays at the start and Clear at the end on every page.
- **Staying put:** acting keeps the bar on its page, so Rotate can be tapped again and again; the bar goes back to the first page when the selection clears.
- The floating More menu is removed (**replaces** the menu from selection-bar-more and more-menu-stays-open).

## Capabilities

### New Capabilities

(none)

### Modified Capabilities

- `table-play`: the selection toolbar's actions show on the bar in pages, with More… cycling through them, instead of in a menu.

## Impact

- client/src/deck/DeckTable.tsx: the selection toolbar builds one ordered list of actions, measures them, and shows a page at a time; SelMore and its menu go.
- client/src/deck/deck.css: `.dk-selmore` goes; the bar keeps one line.
- e2e: the `more()` helper and tests that open the menu (`menuitem`s) press the bar's buttons instead, tapping More… until the action shows.
- A unit test for the page packing.
