## 1. Implementation

- [ ] 1.1 dial.ts: `hide` ("Hide") in place of `show` when the card is shown; unit test
- [ ] 1.2 CardInfo: `hide` sends `unshow`
- [ ] 1.3 SelBar: Show (to everyone) and Hide after Point when every selected card is in my hand, each when it applies

## 2. Tests

- [ ] 2.1 e2e: Dave shows a hand card from the ring, Sam sees it; the ring then offers Hide, and after it Sam sees the back
- [ ] 2.2 e2e: Dave selects two hand cards, Show then Hide from the bar, Sam sees faces then backs; a Table card gets neither
- [ ] 2.3 Run `npm test` and `npx playwright test --trace off`
