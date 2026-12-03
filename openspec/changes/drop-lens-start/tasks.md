# Tasks

## 1. Lens start

- [ ] 1.1 Open the lens with its card row's right end under the finger (kept on screen) instead of centred on it, in `client/src/deck/DeckTable.tsx` `Lens` placement; verify the end card sits under the opening point in the e2e check in 2.1
- [ ] 1.2 In `client/src/deck/gestures.ts`, start `lensIdx` at the row's length when the lens opens and hold it until the finger moves more than about 8 px from where the lens opened, then follow the finger as before; verify with the e2e checks in 2.1

## 2. Verification

- [ ] 2.1 Add e2e checks in `e2e/deckbound-table.spec.ts`: holding over a pile and releasing without moving puts the card on top, also after scrubbing the pile's fan to its middle and tapping outside; holding over a spread and releasing without moving puts the card at the end; the existing far-left drop still lands at the bottom; run `npx playwright test --trace off` and `npm test`
