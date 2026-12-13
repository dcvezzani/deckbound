## 1. Implementation

- [x] 1.1 `checkSetup`: the private zone may be pile, spread, column or free; new message; unit tests (spread accepted, text refused, not per-seat refused)
- [x] 1.2 Setups.tsx: enable the private zone's layout select without Text

## 2. Tests

- [x] 2.1 e2e: a table whose "Private cards" is a spread, saved as a setup, saves without an error and keeps Spread; applied, each player's private cards show in a spread
- [x] 2.2 Run `npm test` and `npx playwright test --trace off`
