## 1. Implementation

- [x] 1.1 Selection bar: count, Info (one card), Point, Clear, More… (Paint instead of More… when only Paint applies) (DeckTable.tsx)
- [x] 1.2 `SelMore` menu: Flip, Rotate, Reverse (one zone), Paint toggle; acting closes it, Paint keeps it open, outside press and Escape close it; CSS above the bar

## 2. Tests

- [x] 2.1 e2e: on a phone with three hand cards selected the bar's items are all within the screen; Rotate through More… closes the menu; Paint toggles and the menu stays; another player's card back shows Paint on the bar; update tests that used Flip, Rotate, Reverse or Paint on the bar
- [x] 2.2 Run `npm test` and `npx playwright test --trace off`
