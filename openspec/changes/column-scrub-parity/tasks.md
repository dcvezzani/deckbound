# Tasks

## 1. Columns rest and follow full view

- [x] 1.1 Let `focusOnLift` keep the focus for columns, and make `focusCard` and `refreshFocus` find a column (`.dk-col`, `.dk-cslot`) and measure vertically, in `client/src/deck/gestures.ts`; verify with the e2e checks in 2.1
- [x] 1.2 Re-apply a resting focus after the column view re-renders (ref plus layout effect calling `refreshFocus`, in `client/src/deck/DeckTable.tsx`); verify that selecting a card in a resting column keeps the magnification in 2.1

## 2. Verification

- [x] 2.1 Add an e2e scenario in `e2e/deckbound-table.spec.ts`: scrub down a column and lift, the cards keep their magnification; tap a neighbour and it stays; open full view on a column card, step twice, close, and the column rests on that card; a press outside clears it; run `npx playwright test --trace off` and `npm test`

## 3. A column moves vertically in full view

- [x] 3.1 Read full view's jog, momentum and taps along y for a column (top and bottom thirds, ˄ ˅ buttons, up and down keys; overflowing details scroll), in `client/src/deck/CardInfo.tsx` and `client/src/deck/deck.css`; verify in the column e2e scenario that a sideways tap does nothing, the bottom and top thirds step, and an 80 px drag up moves two cards
