## 1. Implementation

- [x] 1.1 Reducer: for a pile destination with several cards, reverse the carried ids, restoring each run from a pile to top-first

## 2. Tests

- [x] 2.1 Unit: hand → pile (last card on top, A♦ second); spread → pile; free zone → pile; pile → pile (order kept); pile → spread (unchanged); one card (unchanged)
- [x] 2.2 e2e: select a whole hand and drop it on a pile; the hand's last card is on top
- [x] 2.3 Run lint, `npm test` and `npx playwright test --trace off`
