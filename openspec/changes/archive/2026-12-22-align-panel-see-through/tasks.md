## 1. Implementation

- [x] 1.1 `AlignPanel`: Align to as a two-part toggle (radio roles); fade state set on any button press, cleared 1s after release; the pressed control marked live
- [x] 1.2 CSS under `.dk-align`: translucent panel, dark buttons, toggle, fade with the live control solid, reduced motion

## 2. Tests

- [x] 2.1 e2e: panel buttons are dark; the panel background is translucent; while Move right is held the panel fades but the arrow stays solid; it returns after release
- [x] 2.2 Update e2e that check the Align to radios
- [x] 2.3 Run lint, `npm test` and `npx playwright test --trace off`
