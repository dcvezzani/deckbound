## 1. Server and protocol

- [x] 1.1 `players.flight_look` migration (default `landing`); `profile` accepts `flightLook`; `/api/me` and the profile reply include it; server test

## 2. Client

- [x] 2.1 Flight looks in `anims.ts`: real backs from the landing `CardView` (no striped back unless there is no back image); landing look; start look from the source or the card's back
- [x] 2.2 Flip mid-flight: two-sided flight that turns halfway; no flip when both looks match; landed elements hidden under a flipping flight
- [x] 2.3 `me.flightLook` in the app store, passed to `flyMoves`
- [x] 2.4 You sheet: "Card flights" radio group (Landing look / Flip mid-flight), saved on change
- [x] 2.5 Unit tests: choosing the landing and start looks (hand → face-down pile, pile → own hand, other's hand → pile, no back image)

## 3. Tests

- [x] 3.1 e2e: gather from another player's hand shows the deck back; own face-up hand into a face-down pile under Landing look (back) and Flip mid-flight (face then back); the setting survives continuing in another browser
- [x] 3.2 Run lint, `npm test` and the full e2e suite
