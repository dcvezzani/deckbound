# Tasks

## 1. Pile fan

- [x] 1.1 Add the pinned pile fan (`openPile` UI state) that renders a pile's cards bottom to top as a row in its widened zone, opened by scrubbing a pile and closed by an outside tap, its close button or the pile emptying; verify with an e2e scenario that scrubbing Discard opens a row of its cards that stays open after lifting
- [x] 1.2 Share one display-to-pile index helper between the fan, the drop lens and selection order; verify with a client unit test
- [x] 1.3 Make fan cards selectable, paintable and draggable like a spread, with the selection toolbar applying to them; verify an e2e scenario flips the third card of a pile from its fan
- [x] 1.4 Add Select all and Flip top card to the pile sheet; verify e2e scenarios that Select all then drag moves a whole 40-card pile in order, and Flip top card flips only the top card

## 2. Magnifying while scrubbing

- [x] 2.1 Scale cards near the finger while scrubbing spreads, hands and open pile fans (off under reduced motion); verify in the browser at phone size and with a unit test of the scale curve

## 3. Columns

- [x] 3.1 Scrub columns vertically (preview and paint) and drag on a sideways pull; verify an e2e scenario selects three cards in a column by tap then slide
- [x] 3.2 Carry a column run (pressed card and all cards on top of it) when dragging an unselected column card; verify with a unit test of the run helper and an e2e scenario that moves Q, J and 10 together

## 4. Integration

- [x] 4.1 Run `npm run lint`, `npm test` and `npm run test:e2e` and verify all pass

## Workflow follow-up

- Archive the change after it is deployed and checked.
