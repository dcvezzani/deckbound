## Context

The selection toolbar (`.dk-selbar`, DeckTable.tsx) shows "N selected", Info, Point, More… and Clear. More… (SelMore) opens a fixed-position menu above the bar with Flip, Rotate, Reverse and Paint, and since more-menu-stays-open it stays open between taps, covering the bottom of the hand. When the selection includes cards in another player's hand, Paint sits on the bar instead of More….

## Goals / Non-Goals

**Goals:** nothing floats over the cards; repeated actions stay one tap away; the same order of actions everywhere; More… only when needed.

**Non-Goals:** the zone-selection bar in area editing (it has its own few buttons); the full-view ring; new actions.

## Decisions

- **One ordered list.** The toolbar builds `actions = [Info?, Point?, Flip, Rotate, Reverse?, Paint]` (Info for one card; Point unless spectating; Flip/Rotate/Reverse not when cards are in another player's hand; Reverse for one zone). Each entry is the same button the bar or menu shows today; Paint keeps `aria-pressed`.
- **Pages by measuring.** A hidden copy of the bar's buttons (same class, `visibility: hidden`, positioned off-flow) gives each action's width, along with More…'s. Available width is the bar's width minus the count, Clear and gaps. A pure function `pagesFor(widths, room, moreWidth)` packs greedily in order: if everything fits in `room`, one page and no More…; otherwise each page holds as many as fit in `room - moreWidth`, and a single action wider than that still gets a page of its own. A ResizeObserver on the bar re-measures (rotation, font load, a selection change that adds or drops Info or Reverse).
- **Page state.** `page` lives in the toolbar; More… sets `(page + 1) % pages.length`. It is clamped when the list changes (e.g. Info drops when a second card is selected), so the bar never shows an empty page, and reset to 0 when the selection clears. Acting doesn't change it, so Rotate stays under the finger.
- **More… stays in one place.** It sits just before Clear on every page, so tapping it repeatedly never needs the finger to move. Its `aria-label` is "More…, page 2 of 3", so screen readers hear where they are.
- **A compact count on phones.** At 420 px and below the count shows only its number, in a gold badge; the words ("selected", "in 2 zones") stay for screen readers and in the text content. Buttons get a little less padding there. On a 375 px phone a single selection then pages as Info · Point · Flip, then Rotate · Reverse, then Paint.
- **The menu goes.** SelMore, its outside-press and Escape handling, and `.dk-selmore` are removed; `PaintToggle menu` styling goes with them.

## Risks / Trade-offs

- **Labels shift between pages** → the order is fixed and the count and Clear never move, so a player learns which page holds what; a wide screen shows everything at once.
- **Measurement flicker** → measure in a layout effect before paint; the hidden copy has the same font and padding, so widths match.
- **Tests that relied on the menu** → the `more()` e2e helper taps More… until the named button is on the bar (at most one lap, then fails).
