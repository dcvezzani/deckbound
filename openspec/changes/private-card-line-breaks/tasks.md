## 1. Implementation

- [ ] 1.1 Schema: normalise line breaks, trim blank lines at the ends, collapse repeated blank lines, refuse more than 4 lines (shared/src/cards.ts); unit tests
- [ ] 1.2 `CustomFace` keeps line breaks (`white-space: pre-line`); `customTextSize` fits by the longest line and the line count; unit tests
- [ ] 1.3 Maker: the text box keeps to 4 lines (typing and pasting)

## 2. Tests

- [ ] 2.1 e2e: a two-line card shows on two lines in Decks and on the table, and its name in the log is on one line; a fifth line cannot be typed
- [ ] 2.2 Run `npm test` and `npx playwright test --trace off`
