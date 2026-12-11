## 1. Implementation

- [x] 1.1 `zoneSources(view)`: zones in board order with their known cards' image defs, per-player zones named by seat, empty ones left out; unit test (face-down and others' hand cards excluded)
- [x] 1.2 ColourFromCard: `table` prop replaces `tableDecks`; "On the table" group first; zone defs taken when chosen
- [x] 1.3 PrivateCardMaker passes `table`; CardInfo passes `view`; PullPrivateEntry gets the view from DeckTable

## 2. Tests

- [x] 2.1 e2e: a card with an image face up on the Table; Dave picks its colour via On the table › Table; the face-down Draw pile isn't listed
- [x] 2.2 Run `npm test` and `npx playwright test --trace off`
