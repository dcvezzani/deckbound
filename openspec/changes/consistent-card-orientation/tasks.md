## 1. Client

- [ ] 1.1 Loupe: show the card turned, fitted to the loupe's box (`fitInBox`); no `upright`
- [ ] 1.2 Full view: the whole card and the details thumbnail turned, fitted to the available space; no `upright`; update the `upright` and `fitInBox` comments
- [ ] 1.3 Unit test: fit sizes for 0, 2, 4 and 1 eighth turns in the loupe's box and in full view's space

## 2. Tests

- [ ] 2.1 e2e (phone): rotate a column card 180°: the loupe while scrubbing and full view show it upside down (`data-rot`); a 90° card shows sideways within the loupe's box
- [ ] 2.2 Run `npm test` and `npx playwright test --trace off`
