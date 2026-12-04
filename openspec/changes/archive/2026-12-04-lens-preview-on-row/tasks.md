## 1. Gestures

- [x] 1.1 In `dragMove` (client/src/deck/gestures.ts), clear `loupe` whenever the hover key changes to anything but the open lens's row, including when the lens closes; `lensMove` restores it on the row

## 2. Tests

- [x] 2.1 e2e: drag a card, hold over the hand until the lens opens, see the loupe; slide off onto empty table: loupe hidden, lens still open; back onto the row: loupe shows; on to another zone: lens closed, loupe hidden
- [x] 2.2 Run `npm test` and `npx playwright test --trace off`
