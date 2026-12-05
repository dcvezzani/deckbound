## 1. Layout

- [x] 1.1 In the area's zone list (client/src/deck/DeckTable.tsx), render a line break before a zone with `newRow`, and give each zone a width class from `zone.width` (fit, half, full)
- [x] 1.2 CSS (client/src/deck/deck.css): width classes replace the kind-based sizes (compact stays only-its-room); compact zones next to each other sit 4 px apart, other zones 10 px; lines stay flush with the gutter

## 2. Tests

- [x] 2.1 e2e (phone, 375 px): Discard and Stock piles then seven compact columns, P1 set to start a new row in its Edit sheet: the piles share line 1, the seven columns share line 2 and fit inside the board
- [x] 2.2 e2e: two spreads set to half width sit side by side
- [x] 2.3 Run `npm test` and `npx playwright test --trace off`; update any layout test that relied on columns taking a third of the row
