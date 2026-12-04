# Tasks

## 1. Shared toggle

- [x] 1.1 Extract `toggleCard(zoneId, h)` from `tapCard` in `client/src/deck/gestures.ts` (zone check, `canHandle`, toggle, Paint reset on a new selection) and use it from `tapCard`; verify the existing table selection e2e scenarios still pass

## 2. Full view

- [x] 2.1 Add the Select button between previous and next in `client/src/deck/CardInfo.tsx` (pressed state, label, hidden when the card cannot be selected) and the count under the nav row; verify with the e2e scenario in 3.1
- [x] 2.2 Make the middle-third tap (middle band for a column) toggle the card in Card mode only; verify in 3.1 that navigation gestures leave the selection alone
- [x] 2.3 Show the selected outline and check mark on the full card in `client/src/deck/deck.css`; verify in 3.1

## 3. Verification

- [x] 3.1 Add an e2e scenario in `e2e/deckbound-table.spec.ts`: Select, next twice, Select gives "2 selected"; a middle tap toggles; drags, a flick and side taps do not change the selection; Select works in Details mode and a description tap does not; closing shows the toolbar with the count; selecting in another zone starts over; run `npx playwright test --trace off` and `npm test`
