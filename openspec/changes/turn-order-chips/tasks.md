## 1. Order

- [x] 1.1 client/src/lib/turnOrder.ts: occupied seats from the active seat in the current direction, wrapping; seat order when real-time or no active seat; unit tests (wrap, reverse, empty seats)

## 2. Chip row

- [x] 2.1 Render chips in `turnOrder`; reset the row's scroll to the start when the active seat or direction changes; short slide when chips reorder
- [x] 2.2 Active chip wrapper `.dk-turnchip` (`data-testid="turn-bar"`): gold fill and "your turn" + joined Next when mine, gold ring and "turn" otherwise; hint in its title
- [x] 2.3 Remove the `.dk-turn` bar; with the header folded in turn mode, show only the active chip wrapper

## 3. Tests

- [x] 3.1 Update e2e that read the turn bar ("Your turn" → "your turn" on the chip, Next on the chip)
- [x] 3.2 e2e: four seats, the row reads in turn order and re-rotates after Next (Reverse has no button in this table view, so the reversed order is covered by the turnOrder unit tests); folded header keeps the active chip and Next
- [x] 3.3 Run `npm test` and `npx playwright test --trace off`
