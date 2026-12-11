## 1. Server

- [ ] 1.1 `TablePatch.renamed` (old handle to new); the session passes the applied action's type and actor to `patch`
- [ ] 1.2 Projection: add `renamed` to the actor's own patch for `flip`, `rotate` and `reverseCards` only
- [ ] 1.3 Unit tests: the actor gets the map after flipping a Table card face down; other players do not; no map after a shuffle, cut, deal or move

## 2. Client

- [ ] 2.1 Apply `renamed` to the selection (deck store) before the update renders
- [ ] 2.2 `SelMore` stays open after Flip, Rotate and Reverse; closes on a press outside, Escape, or when the selection clears; Flip no longer clears the selection
- [ ] 2.3 Full view follows `renamed`; remove the place-following fallback

## 3. Tests

- [ ] 3.1 e2e: Rotate twice with the menu open; Flip a Table card face down and back with the card selected throughout; Escape and a press outside close the menu; update the tests that expected the menu to close or the selection to clear
- [ ] 3.2 Run `npm test` and `npx playwright test --trace off`
