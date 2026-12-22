## 1. Implementation

- [x] 1.1 `swipeClose.ts`: `shouldClose(dy, height, velocity)` and the start rule (header, or body at the top moving down); unit tests
- [x] 1.2 `Drawer`: grab handle; drag follows the finger; release closes or springs back; reduced motion
- [x] 1.3 CSS for the handle and drag

## 2. Tests

- [x] 2.1 e2e (phone): open Log, swipe the header down past a third: it closes; a short drag springs back; with the log scrolled down, a downward swipe on the content scrolls and the panel stays; at the top, a downward swipe on the content closes it
- [x] 2.2 Run `npm test` and `npx playwright test --trace off`
