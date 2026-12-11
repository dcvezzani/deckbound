## 1. Implementation

- [x] 1.1 dial.ts: `closesRing(a)` and `insideRing(p, ring)`; unit tests
- [x] 1.2 CardDial: acting closes only when `closesRing`; the ring keeps its focus by action key across changes to `actions`
- [x] 1.3 CardDial: a press inside the disc that moves 8 px dials (pointer captured, focus from the centre, the following click swallowed); a still press taps through; outside closes

## 2. Tests

- [x] 2.1 Update ring e2e tests that expect it to close after an action
- [x] 2.2 e2e (phone): Rotate twice with the ring open; lift, press and slide to another action, tap the centre; tap outside closes; Select still closes it
- [ ] 2.3 Run `npm test` and `npx playwright test --trace off`
