# Tasks

## 1. Card info view

- [ ] 1.1 Add a `cardInfo` sheet kind to `client/src/deck/store.ts` and a `CardInfo` sheet in `client/src/deck/` showing the large upright card, name, "Copy N of M", deck name when ambiguous, description, `MetaList` properties and abilities, and the location line; verify with a client unit test that renders it for a visible card with properties and abilities
- [ ] 1.2 Render hidden cards with the back and location only ("Draw, card 7 of 40", "In Sam's hand"); verify the unit test checks no name, properties or copy number appear for a hidden card
- [ ] 1.3 Add the full-screen card view (tap the card to open, tap again to close); verify in the browser at phone and desktop sizes that the card fits the screen without distortion

## 2. Opening card info

- [ ] 2.1 Detect a double tap in `client/src/deck/gestures.ts` (second tap on the same card within 300 ms) that restores the prior selection and opens card info; delay a pile's actions sheet by the same window so a double tap opens its top card's info; verify a unit test for the double-tap detection and that single taps still select at once
- [ ] 2.2 Open card info on right-click (`contextmenu`) of a card and suppress the browser menu; verify in the browser with a mouse
- [ ] 2.3 Add Info to the selection toolbar when exactly one card is selected and Top card info to the pile sheet; verify both open card info in the browser
- [ ] 2.4 Add e2e scenarios to `e2e/deckbound-table.spec.ts`: double-tap a hand card shows its name and copy number and leaves it unselected; a card back in another player's hand shows only "In <name>'s hand"; Info from the toolbar; verify `npm run test:e2e` passes

## 3. Integration

- [ ] 3.1 Check that Decks & card reference (Info panel) lists definitions with their properties and offers Clone to my library; run `npm run lint`, `npm test` and `npm run test:e2e` and verify all pass

## Workflow follow-up

- Archive the change after it is deployed and checked.
