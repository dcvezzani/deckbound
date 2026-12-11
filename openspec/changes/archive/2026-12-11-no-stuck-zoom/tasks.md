## 1. Implementation

- [x] 1.1 styles: a phone rule giving inputs, selects and textareas at least 16 px (one rule in styles.css, marked important so it also outranks deck.css)
- [x] 1.2 lib/zoom.ts `resetZoom()` (viewport maximum-scale toggle, skipped at scale 1); unit test
- [x] 1.3 Sheet calls `resetZoom()` when it closes

## 2. Tests

- [x] 2.1 e2e (375 px): every visible input, select and textarea in the card maker, Pick from a card, the Deal sheet and Settings computes to ≥ 16 px
- [x] 2.2 Run `npm test` and `npx playwright test --trace off`
