# Tasks

## 1. Telescoping rows

- [ ] 1.1 Add a pure `telescope` layout in `client/src/deck/handling.ts` and unit tests (focus card fully visible, wide neighbours, compressed rest, fits the width)
- [ ] 1.2 Lay out spreads, hands and pile fan rows from it, hit-test from the same positions, re-centre on rest, and keep the focus after lifting until a tap outside or a new scrub; verify an e2e scenario that taps the card beside the focus in a 40-card spread
- [ ] 1.3 Wrap pile fans of more than 20 cards into rows of up to 13; verify an e2e check that a 52-card fan shows four rows and a unit test of the row split

## 2. Selecting

- [ ] 2.1 Move the selection toolbar into the bottom tabs row (same height, swapped contents); verify an e2e check that selecting a hand card does not move the hand
- [ ] 2.2 Add the Paint toggle (on by default, reset per selection); with it off, scrubs only telescope and magnify; verify an e2e scenario that paints with it on and taps one card with it off
- [ ] 2.3 Place the large card above or below the scrubbed cards, whichever has more room, sized to fit; verify in the browser with a fan near the top of the screen

## 3. Piles and double tap

- [ ] 3.1 Add All face down and All face up to the pile's actions; verify an e2e scenario
- [ ] 3.2 Make a double tap flip a pile's top card, or the tapped card where allowed, keeping the selection; verify an e2e scenario on the draw pile and a hand card

## 4. Integration

- [ ] 4.1 Run `npm run lint`, `npm test` and `npm run test:e2e` and verify all pass

## Workflow follow-up

- Apply together with `card-full-view` (card info moves from double tap to press and hold).
- Archive the change after it is deployed and checked.
