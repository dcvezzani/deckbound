## 1. Implementation

- [x] 1.1 General `Dial` component from `SelectDial`; full view keeps its behaviour (unit and e2e tests still pass)
- [x] 1.2 Recent-movers store: per-batch 5 s expiry for other players' moves; Show markers setting in localStorage
- [x] 1.3 `Card` on the board shows a marker only when recent or Show markers is on; full view and lens always
- [x] 1.4 Move animation glows the source zone or its stand-in
- [x] 1.5 Info panel: Leave table dial button with Decks, Settings, Show/Hide markers; spectators get plain buttons; hint text

## 2. Tests

- [x] 2.1 Unit: recent-movers expiry per batch
- [x] 2.2 e2e: Sam plays a card; Dave sees the badge, then not after 5 s; full view still shows it; Dave turns Show markers on via Info's ring and sees it again, also after reload; tapping Leave table asks
- [x] 2.3 e2e: the source zone glows on another player's move
- [x] 2.4 Update e2e tests that expect permanent badges
- [x] 2.5 Run `npm test` and `npx playwright test --trace off`
