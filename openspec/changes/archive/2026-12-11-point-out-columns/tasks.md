## 1. Implementation

- [x] 1.1 store: `ogMenu`; gestures: a tap on the front column's header sets `ogMenu`, a tap on another header brings it to the front
- [x] 1.2 OverlapGroup: ZoneMenu under the front column's header when `ogMenu` names it; not in Edit mode or for spectators

## 2. Tests

- [x] 2.1 e2e (phone): Dave taps P3's header twice, Point out; Sam sees the pulse; a slide along the headers still scrubs
- [x] 2.2 Run `npm test` and `npx playwright test --trace off`
