## 1. Client

- [x] 1.1 Loupe: show the card turned, fitted to the loupe's box (`fitInBox`); no `upright`
- [x] 1.2 Full view: the whole card and the details thumbnail turned, fitted to the available space; no `upright`; update the `upright` and `fitInBox` comments
- [x] 1.3 Unit test: fit sizes for 0, 2, 4 and 1 eighth turns in the loupe's box and in full view's space

## 2. Tests

- [x] 2.1 e2e (phone): rotate hand cards 180° (scrubbing the hand shows the loupe): the loupe while scrubbing and full view show it upside down (`data-rot`); a 90° card shows sideways within the loupe's box
- [x] 2.2 Run `npm test` and `npx playwright test --trace off`
