## 1. Gestures

- [x] 1.1 `verticalSwipe(dy, vy)` and `detailsScrolls(dir, el)` in client/src/deck/handling.ts with unit tests (distance, flick, Details at the top / bottom / middle)
- [x] 1.2 FullView: drop the column axis (jog, momentum and taps sideways for every zone); lock a press to jog or swipe at `TAP_SLOP`
- [x] 1.3 Swipe up shows Details (remembered); swipe down goes back to Card, then closes; follow and fade while swiping down, spring back otherwise
- [x] 1.4 Scrollable Details: presses not at the needed edge scroll natively; at the edge they swipe
- [x] 1.5 Keys: ← / → step, ↑ / ↓ do what the swipes do, Escape closes
- [x] 1.6 CSS: `.dk-fullview` `touch-action: none`, long details scroll by drag; remove the `.vertical` rules

## 2. Tests

- [x] 2.1 Update e2e that relied on vertical column stepping or the ↑/↓ keys stepping
- [x] 2.2 e2e: swipe up and back, swipe down closes, a short swipe down springs back, a column steps sideways (swipe and right-third tap), long Details scroll before closing
- [x] 2.3 Run `npm test` and `npx playwright test --trace off`
