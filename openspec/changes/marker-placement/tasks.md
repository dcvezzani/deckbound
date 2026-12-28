## 1. Shared and server

- [ ] 1.1 `TableDeck.markerSpot`, `TableDeckView.markerSpot`; `markerSpot` action (schema, reducer: seated only, clamp, set/reset, log); reducer tests

## 2. Client

- [ ] 2.1 `CardFace`: the badge at the deck's spot, kept inside the card at every size
- [ ] 2.2 Full view ring: Place marker (seated players, cards whose deck is known)
- [ ] 2.3 Placing overlay: sample badge, tap to move, drag, Save / Cancel / Reset to corner; `spotFromPoint` with unit tests

## 3. Tests

- [ ] 3.1 e2e (phone, two players): drag to bottom-left and save, both see it; tap a spot; Cancel leaves it; Reset; another deck unaffected; log line
- [ ] 3.2 Lint, typechecks and the touched tests (CI runs the full suite)
