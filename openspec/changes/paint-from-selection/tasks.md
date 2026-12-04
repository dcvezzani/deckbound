# Tasks

## 1. Paint adds from anywhere

- [x] 1.1 Make a paint stroke always select in `startScrub` (`client/src/deck/gestures.ts`), whether it starts on a selected card or not; verify with the e2e check in 1.2
- [x] 1.2 Add an e2e check in `e2e/deckbound-table.spec.ts`: tap a card in a 30-card hand, press that same card and slide across the next three, and four cards are selected; tapping one of them deselects it; run `npx playwright test --trace off` and `npm test`
