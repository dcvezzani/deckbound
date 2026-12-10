## 1. Implementation

- [x] 1.1 `dial.ts`: `dialActions(view, card)`, `angleToIndex`, `sizeAt`; unit tests
- [x] 1.2 Select: tap toggles; press and slide over 10 px opens the ring (pointer capture); dotted ring style
- [x] 1.3 `CardDial`: raised, clamped ring; dialling with telescoping sizes, centre label and vibration; reduced-motion outline
- [x] 1.4 After release: tap an action, tap the centre for the focus, tap outside or Escape to close; acting sends the intent (or point) and keeps full view open

## 2. Tests

- [x] 2.1 e2e: tap still selects; slide to Flip, release, tap the centre and the card turns over; tap Rotate directly; tap outside closes; a face-up Table card offers no Show or Peek; the ring stays inside the screen on a phone
- [x] 2.2 Run `npm test` and `npx playwright test --trace off`
