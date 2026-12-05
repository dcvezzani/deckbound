## 1. Data

- [ ] 1.1 `Zone.drop` (shared/src/table.ts) through `zoneAdd` / `zoneUpdate` (reducer), the view (server projection, protocol) and setups (shared/src/setups.ts); reducer and setups round-trip tests
- [ ] 1.2 Drop spot select (Default, In place, Lens) in the Add zone and Edit sheets for columns, spreads and hands

## 2. Client

- [ ] 2.1 Device default in localStorage and the Settings sheet; pure `dropMode` (piles always lens); unit tests
- [ ] 2.2 In-place state: `openTarget` starts it at the default spot; `dragMove` moves the caret from the finger (columns by y, rows by x), magnifies and sets the loupe; another target clears it; unit test for the caret index
- [ ] 2.3 Caret drawn in columns, spreads and hands; `endDrag` drops at the caret
- [ ] 2.4 Overlapped column rises while its caret shows; collapsed hand opens and shows its caret

## 3. Tests

- [ ] 3.1 e2e (phone): In place into the middle of a column; release at once after the hold lands at the end; piles keep the lens; a zone set to Lens wins; overlapped column rises
- [ ] 3.2 Run `npm test` and `npx playwright test --trace off`
