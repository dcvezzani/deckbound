## 1. Order

- [ ] 1.1 client/src/lib/turnOrder.ts: occupied seats from the active seat in the current direction, wrapping; seat order when real-time or no active seat; unit tests (wrap, reverse, empty seats)

## 2. Chip row

- [ ] 2.1 Render chips in `turnOrder`; reset the row's scroll to the start when the active seat or direction changes; short slide when chips reorder
- [ ] 2.2 Active chip wrapper `.dk-turnchip` (`data-testid="turn-bar"`): gold fill and "your turn" + joined Next when mine, gold ring and "turn" otherwise; hint in its title
- [ ] 2.3 Remove the `.dk-turn` bar; with the header folded in turn mode, show only the active chip wrapper

## 3. Tests

- [ ] 3.1 Update e2e that read the turn bar ("Your turn" → "your turn" on the chip, Next on the chip)
- [ ] 3.2 e2e: four seats, the row reads in turn order and re-rotates after Next and after Reverse; folded header keeps the active chip and Next
- [ ] 3.3 Run `npm test` and `npx playwright test --trace off`
