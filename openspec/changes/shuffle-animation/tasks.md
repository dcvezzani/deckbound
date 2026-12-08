## 1. Client

- [ ] 1.1 `useTableAnims` in client/src/deck/anims.ts: run each fresh animation batch once after commit; dispatch `shuffle`; used by DeckTable
- [ ] 1.2 `riffle()` overlay (six clones, split / lean / drop alternating / square, about 0.7 s, removes itself, no pointer events) and the actor name label for other players; reduced motion shows only the label
- [ ] 1.3 Unit test: the overlay is built over the pile and removed after it finishes; nothing for an empty pile; reduced motion builds no clones

## 2. Tests

- [ ] 2.1 e2e (phone, two players): Shuffle shows the riffle over the pile and it is gone within a second; the other player sees the shuffler's name; with reduced motion only the name; tapping the pile during the riffle opens its actions
- [ ] 2.2 Run `npm test` and `npx playwright test --trace off`
