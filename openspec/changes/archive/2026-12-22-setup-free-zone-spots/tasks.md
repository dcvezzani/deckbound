## 1. Shared

- [x] 1.1 `SetupZone.spots` schema and type; `PlanZone.spots` passed through `expandSetup`
- [x] 1.2 `recordSetup`: free zones record spots in card order (sample copy for per-seat)
- [x] 1.3 `applySetup`: place free-zone cards on spots in order; cascade beyond them and when there are none
- [x] 1.4 Unit tests: record and apply round trip; more cards than spots; no spots fan out; per-seat free zone

## 2. Client

- [x] 2.1 Setup editor: drop spots when the layout leaves Free

## 3. Tests

- [x] 3.1 e2e: lay out cards in a free zone, save as a setup, apply it on a new table: same spots
- [x] 3.2 Run lint, `npm test` and `npx playwright test --trace off`
