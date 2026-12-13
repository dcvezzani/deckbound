## 1. Implementation

- [x] 1.1 reducer: `applySeatLimit` checks all of a seat's zones and names where cards are; `clearSeat` (host) moves a seat's cards to a zone, clears `vacated`, removes the seat with open seating; `resolveVacated` reuses it; unit tests
- [x] 1.2 protocol/server: `table.kick` with `withPrivate` unloads the player's private deck first; unit test
- [x] 1.3 client: hide player rows of empty seats with no cards
- [x] 1.4 client: kick sheet with "Also remove their private cards"; Table settings list of empty seats holding cards with pile picker and Clear; banner wording

## 2. Tests

- [x] 2.1 e2e: Bill (a real player) holds a card in a per-player zone of another area and is kicked with private cards: his private cards go, his row stays (cards), the seat count refusal names the zone; Dave clears Bill's seat to a pile; the row goes and the seat count can be lowered
- [x] 2.2 Run `npm test` and `npx playwright test --trace off`
