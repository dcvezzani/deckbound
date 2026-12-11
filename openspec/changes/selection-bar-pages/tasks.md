## 1. Implementation

- [x] 1.1 `pagesFor(widths, room, moreWidth)`: greedy packing in order; one page and no More… when everything fits; an over-wide action gets its own page; unit tests
- [x] 1.2 Selection toolbar: build the ordered action list (Info, Point, Flip, Rotate, Reverse, Paint, with today's conditions); measure with a hidden copy in a layout effect and a ResizeObserver; show one page; More… just before Clear, cycling with wrap, `aria-label` "More actions, page n of N"; clamp the page when the list changes and reset it when the selection clears
- [x] 1.3 Remove SelMore, its menu and `.dk-selmore`; keep Paint's `aria-pressed` look on the bar

## 2. Tests

- [x] 2.1 Update the e2e `more()` helper and tests using `menuitem` to tap More… until the action shows
- [x] 2.2 e2e on a phone: Rotate twice from its page; More… goes round back to page 1; no element covers the hand; on a wide screen there is no More…
- [x] 2.3 Run `npm test` and `npx playwright test --trace off`
