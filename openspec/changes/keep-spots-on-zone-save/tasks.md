## 1. Implementation

- [ ] 1.1 `zoneUpdate`: clear spots (and a text zone's text) only when the layout changes

## 2. Tests

- [ ] 2.1 Unit: `zoneUpdate` with the same layout keeps `pos`; a different layout clears it
- [ ] 2.2 e2e: lay out three cards in a free zone, turn on Lock height and save: the cards stay put
- [ ] 2.3 Run lint, `npm test` and `npx playwright test --trace off`
