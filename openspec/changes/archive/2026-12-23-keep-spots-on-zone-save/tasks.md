## 1. Implementation

- [x] 1.1 `zoneUpdate`: clear spots (and a text zone's text) only when the layout changes

## 2. Tests

- [x] 2.1 Unit: `zoneUpdate` with the same layout keeps `pos`; a different layout clears it
- [x] 2.2 e2e: lay out three cards in a free zone, turn on Lock height and save: the cards stay put
- [x] 2.3 Run lint, `npm test` and `npx playwright test --trace off`
