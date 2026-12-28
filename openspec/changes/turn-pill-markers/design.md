## Context

`ModePill` in `client/src/deck/DeckTable.tsx` (collapsed-turn-button) draws the collapsed header's turn button: "Next" for the active player and "<name>'s turn" for others. The tap and the hold work the same way for everyone. The badges on cards are `.mover-badge` (initials from `initialsOf`, the seat colour, and the text colour from `inkOn`). The reducer's `nextSeat(state, from)` finds the next occupied seat in `turn.direction`.

## Decisions

- **Next player**: export `nextSeat` from shared (it needs `seats` and `turn` only) and call it on the view (`TableView` carries `seats` and `turn`). If it returns the active seat (only one player is seated), there's no right marker.
- **Markup**: `<span class="dk-pill-mark">` before and after the label, each with `aria-hidden`. The button's `aria-label` names both players: "Next: Sam plays after you. Hold to switch to real-time", or "Sam's turn, then Dave. Hold to switch to real-time".
- **Look**: the badges are 26 px circles inside the 40 px pill, 5 px from its rounded ends, with the pill's padding cut so they hug the ends. They use the seat colour and ink, with a thin ring in the pill's border colour so they read as part of the button. On the gold Next pill the ring is gold.
- **Data**: `data-testid="pill-now"` and `data-testid="pill-next"` hold the initials, for tests.

## Risks / Trade-offs

- The header is tight on a 375 px phone. The pill grows by about 40 px and the title already shrinks with an ellipsis. The e2e test checks that the pill, ▾ and gear stay inside the screen.

## As built

- `nextSeat` is exported from `shared/src/reducer.ts`, typed for anything with `seats` (id, playerId) and `turn.direction`, so `TableView` fits. Unit test: `shared/test/turn-pill-markers.test.ts`, which covers empty seats, reversal and a lone player. Reversal isn't tested end to end because the Deckbound table has no Reverse control.
- `ModePill` renders `.dk-pill-mark` spans (`pill-now` and `pill-next`) around `.dk-pill-label`. The aria-label reads "Next: Sam plays after you. Hold to switch to real-time" or "Dave's turn, then you. Hold to switch to real-time".
- `deck.css`: the pill is an inline flex row with 5 px end padding once it has markers. The markers are 26 px circles with a 1.5 px ring, in the line colour or gold on Next.
- e2e: "turn-pill-markers" (three players on phones). The "collapsed-turn-button" test's text checks now include the markers' initials.
