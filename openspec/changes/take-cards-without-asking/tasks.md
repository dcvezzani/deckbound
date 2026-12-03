# Tasks

## 1. Server: take without asking

- [x] 1.1 Remove `needsConsent`/`makeRequest` from the `move` and `draw` paths in `shared/src/reducer.ts` so taking from another player's hand or per-player zone moves at once; verify with new reducer tests in `shared/test` (move and draw from Sam's hand and Sam's per-player zone succeed for Alex)
- [x] 1.2 Word logs for taking as "<who> took <n cards / visible names> from <owner>'s <hand|zone>" with `privateText` naming the cards for the taker and the owner; verify a reducer test checks public and private texts and that Kim's text names no hidden card
- [x] 1.3 Keep flip, rotate, reverse and shuffle of another player's cards refused; verify the existing refusal tests still pass
- [x] 1.4 Remove take requests: `respondTake`, take `requestExpire` handling, `TakeRequest` and take entries in `RequestView` (`shared/src/table.ts`, `shared/src/protocol.ts`, `server/src/projection.ts`, `server/src/tables.ts`); clear pending `requests` in `migrateState`; verify `npm run build` succeeds and a migration test loads a table with a pending take request
- [x] 1.5 Replace server and shared tests that expect take requests (per-player zones, request expiry, take-from-hand) with tests for immediate taking; verify `npm test` passes

## 2. Client: pick from another player's hand

- [x] 2.1 Let seated players select and drag cards in another player's hand in `client/src/deck/gestures.ts` (spectators still cannot); verify in the browser that a card back dragged from Sam's hand onto the Table lands there
- [x] 2.2 Hide Flip, Rotate and Reverse in the selection toolbar when the selection is in another player's zone; verify the toolbar shows only the count and Clear for such a selection
- [x] 2.3 Show the hand owner a prominent notice for another player's "took … from your …" log entry in `client/src/deck/DeckTable.tsx`; verify Sam sees "Alex took a card from your hand"
- [x] 2.4 Add an e2e scenario to `e2e/deckbound-table.spec.ts`: Alex takes a card from Sam's hand onto the Table, Sam is notified, Kim's log names no card; verify `npm run test:e2e` passes

## 3. Integration

- [x] 3.1 Run lint, unit, integration and e2e suites (`npm run lint`, `npm test`, `npm run test:e2e`) and verify all pass

## Workflow follow-up

- Archive the change after it is deployed and checked.
