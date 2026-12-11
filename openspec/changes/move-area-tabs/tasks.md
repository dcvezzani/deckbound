## 1. Implementation

- [ ] 1.1 DeckTable: in Edit mode, ‹ › buttons beside the edited area's tab send `areaMove` (index ±1); disabled at the ends; hidden with one area; the tab stays in view after a move
- [ ] 1.2 Rename the Edit-mode button to "Rename, move or remove area"; update e2e tests that use the old label
- [ ] 1.3 deck.css: the arrow buttons in the tab row (phone tap size)

## 2. Tests

- [ ] 2.1 e2e (phone): Dave edits Bank (the second of three areas), taps ‹ and Bank is first for Sam too; › twice makes it last and › is disabled; the buttons go when Dave taps Done; Sam, not editing, has none
- [ ] 2.2 Run `npm test` and `npx playwright test --trace off`
