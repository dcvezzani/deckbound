# Tasks

## 1. Announcements

- [x] 1.1 Add `announce` to log entries for moves into or out of another player's hand (take, pass, draw from a hand) in `shared/src/reducer.ts` and project it in `server/src/projection.ts`; verify reducer tests check the flag on take, pass and draw-from-hand entries and its absence on ordinary moves
- [x] 1.2 Show a prominent notice to every participant for new announced entries, using the viewer's text, and remove the "from your …" text match; verify an e2e scenario where Kim sees "Alex took 1 card from Sam's hand" and Sam's notice names the card

## 2. Dropping into another player's hand

- [x] 2.1 Make the viewed player's hand row a drop target (end of hand, lens on hold) in `client/src/deck/DeckTable.tsx`; verify an e2e scenario where Dave, viewing Sally's side, drops a card on her hand row and it becomes her last card, and everyone is notified

## 3. Integration

- [x] 3.1 Run `npm run lint`, `npm test` and `npm run test:e2e` and verify all pass

## Workflow follow-up

- Archive `take-cards-without-asking` before archiving this change.
- Archive the change after it is deployed and checked.
