# Tasks

## 1. Paint adds from anywhere

- [x] 1.1 In `startScrub` (`client/src/deck/gestures.ts`), paint from a selected card and clear the selection for a stroke from an unselected card in the selection's zone; verify with the e2e check in 1.2
- [x] 1.2 Add an e2e check in `e2e/deckbound-table.spec.ts`: tap a card in a 30-card hand, press that same card and slide across the next three, and four cards are selected; tapping one of them deselects it; a stroke from an unselected card clears the selection; the column paint check starts on the selected card; run `npx playwright test --trace off` and `npm test`
