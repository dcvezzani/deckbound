## 1. Gestures

- [ ] 1.1 `verticalSwipe(dy, vy, scroll)` in client/src/deck/handling.ts with unit tests (distance, flick, Details at the top / bottom / middle)
- [ ] 1.2 FullView: drop the column axis (jog, momentum and taps sideways for every zone); lock a press to jog or swipe at `TAP_SLOP`
- [ ] 1.3 Swipe up toggles Card / Details (remembered); swipe down closes; follow and fade while swiping down, spring back otherwise
- [ ] 1.4 Scrollable Details: presses not at the needed edge scroll natively; at the edge they swipe
- [ ] 1.5 Keys: ← / → step, ↑ toggles the mode, ↓ and Escape close
- [ ] 1.6 CSS: `.dk-fullview` `touch-action: none`, `.dk-fv-details.scrolls` `pan-y`; remove the `.vertical` rules

## 2. Tests

- [ ] 2.1 Update e2e that relied on vertical column stepping or the ↑/↓ keys stepping
- [ ] 2.2 e2e: swipe up and back, swipe down closes, a short swipe down springs back, a column steps sideways (swipe and right-third tap), long Details scroll before closing
- [ ] 2.3 Run `npm test` and `npx playwright test --trace off`
