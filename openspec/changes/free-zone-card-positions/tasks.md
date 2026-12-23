## 1. Shared

- [x] 1.1 `Zone.slots`, `Zone.slotSnap`; `zoneSlots` action (area edit, undoable, logs); dropped when the layout leaves free; projection and ZoneView
- [x] 1.2 Setups: `slots`, `slotSnap` recorded, planned, applied (dealt cards fill positions first)
- [x] 1.3 Unit tests: set, clear, toggle, undo, layout change; setup round trip and dealing onto positions

## 2. Client

- [x] 2.1 `snapToSlots` in `freeLayout.ts` with unit tests (one card, onto a filled position, a group in list order, past the end, out of range)
- [x] 2.2 Gesture free-drop: position snapping before the zone's Snap; block drags snap the lead
- [x] 2.3 `FreeBody`: outlines for open positions
- [x] 2.4 Edit sheet: Use current spots / Clear buttons; Snap to card positions checkbox

## 3. Tests

- [x] 3.1 e2e: record positions, move the cards away (outlines show), carry a card near a position (lands exactly on it), carry one onto it again (stacks), switch snapping off (a group drop, one per position in order, is covered by the `slotSpots` unit tests)
- [x] 3.2 Run lint, `npm test` and `npx playwright test --trace off`
