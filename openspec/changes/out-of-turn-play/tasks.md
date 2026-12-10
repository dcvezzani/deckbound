## 1. Turn rule

- [ ] 1.1 `TableSettings.turnRule` and the `settings` action (host only, logged); permission check honours it (shared)
- [ ] 1.2 Turn rule select in table settings (client)
- [ ] 1.3 Setups: record, editor select, apply (shared/src/setups.ts, reducer applySetup, Setups.tsx)
- [ ] 1.4 Unit tests: Relaxed lets a non-active player play onto a shared zone; Strict refuses; only the host changes it; setups round-trip it

## 2. Who played a card

- [ ] 2.1 `CardInst.by`: set when a card lands in another zone, kept on reorder, cleared by deal, apply, shuffle, gather and entering a hand (shared reducer)
- [ ] 2.2 `CardView.by` in the projection for cards outside hands (server)
- [ ] 2.3 Badge on cards (initials on seat color) except one's own, hands and stacked piles; also in the loupe and full view (client)
- [ ] 2.4 Unit tests for `by` (set, kept, cleared) and the projection

## 3. Tests

- [ ] 3.1 e2e: on Sam's turn (Relaxed) Dave plays onto Table; Sam sees a "D" badge, Dave sees none; the host switches to Strict and Dave is refused
- [ ] 3.2 Run `npm test` and `npx playwright test --trace off`
