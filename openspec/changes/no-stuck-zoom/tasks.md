## 1. Implementation

- [ ] 1.1 styles: a phone rule giving inputs, selects and textareas at least 16 px (styles.css and deck.css)
- [ ] 1.2 lib/zoom.ts `resetZoom()` (viewport maximum-scale toggle, skipped at scale 1); unit test
- [ ] 1.3 Sheet calls `resetZoom()` when it closes

## 2. Tests

- [ ] 2.1 e2e (375 px): every visible input, select and textarea in the card maker, Pick from a card, the Deal sheet and Settings computes to ≥ 16 px
- [ ] 2.2 Run `npm test` and `npx playwright test --trace off`
