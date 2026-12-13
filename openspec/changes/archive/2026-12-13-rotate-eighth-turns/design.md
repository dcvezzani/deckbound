## Context

`rotate { by }` takes steps of 45°; the Deckbound table sends `by: 2` from the More menu and from full view's ring. Cards, the loupe, full view, piles and zone sizing already handle all eight steps (`turnedRoom`, `pileShown`, `turnedFit`).

## Decisions

- **One step per tap, clockwise.** `by: 1` in both places. No counter-clockwise button and no picker (option A): a card turned too far is turned on round to where it should be.
- **Logging and undo** are unchanged: each tap is one rotate action.

## Risks / Trade-offs

- **A quarter turn takes two taps** → accepted. The toolbar and ring stay open after Rotate, so a second tap is right there.
