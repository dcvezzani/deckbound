# Tasks

## 1. Switch player

- [x] 1.1 Add a Switch player button to the table header in `client/src/deck/DeckTable.tsx`, shown when this phone has more than one person at the table, opening the existing "Who's playing?" cover; verify in the browser that choosing a guest shows the pass cover and then the guest's hand
- [x] 1.2 Add an e2e scenario (a new `e2e/shared-phone.spec.ts`): Dave adds guest Sally, switches to Sally in real-time mode and back to Dave, and the mode and turn are unchanged; verify `npm run test:e2e` passes

## 2. Chip status

- [x] 2.1 Show "shared phone" instead of "away" on chips of guests and phone hosts who are not holding the phone, using the seat's `guest`, `phoneHost` and `disconnected` flags; verify in the same e2e scenario that a remote player sees "shared phone" on Sally's chip while Dave holds the phone

## 3. Integration

- [ ] 3.1 Run `npm run lint`, `npm test` and `npm run test:e2e` and verify all pass

## Workflow follow-up

- Archive the change after it is deployed and checked.
