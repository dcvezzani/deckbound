## 1. Gestures

- [ ] 1.1 In `openTarget` (client/src/deck/gestures.ts), open a zone's lens only when it holds cards besides the carried ones; otherwise only vibrate

## 2. Tests

- [ ] 2.1 e2e: hold a dragged card over an empty spread past the hold time: no lens, the zone is highlighted, and releasing makes it the spread's only card; then hold over the spread again (now one card): the lens opens
- [ ] 2.2 Run `npm test` and `npx playwright test --trace off`
