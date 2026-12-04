# Tasks

## 1. Paint adds from anywhere

- [x] 1.1 In `startScrub` (`client/src/deck/gestures.ts`), paint from a selected card and erase (deselect the cards passed) for a stroke from an unselected card in the selection's zone; verify with the e2e check in 1.2
- [x] 1.2 Add an e2e check in `e2e/deckbound-table.spec.ts`: tap a card in a 30-card hand, press that same card and slide across the next three, and four cards are selected; tapping one of them deselects it; a stroke from an unselected card deselects the cards it passes and keeps the rest; the column paint check starts on the selected card; run `npx playwright test --trace off` and `npm test`
