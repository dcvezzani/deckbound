## Why

Shuffling a pile shows nothing: the server tells every player that a pile was shuffled, but the Deckbound table ignores it, so neither the shuffler nor anyone else sees it happen (only the log says so).

## What Changes

- Shuffling a pile plays a short riffle over it (about 0.7 s) for every player: the pile splits into two halves that slide apart, lean in, drop back in alternating one by one and square up. The cards drawn are copies of the pile's top card, so each deck's own back shows.
- Other players also see the shuffler's name over the pile in the shuffler's color.
- With reduced motion on, no movement: only the name (for other players).
- A random cut plays the same riffle for now (the server reports it as a shuffle).
- The animation is drawn over the pile and never blocks taps or changes the pile itself.
- Unchanged: other animations (moves, flips, deals) stay unwired for now.

## Capabilities

### Modified Capabilities
- `table-play`: new requirement for the shuffle animation

## Impact

- client: a listener for the table store's animation events in the Deckbound table (reusable for later animations), and the riffle overlay; deck.css keyframes.
- shared/server: none (the shuffle event already exists).
- Tests: client unit test for the overlay's timing and clean-up; e2e on a phone (copies appear and go, the other player sees the name, reduced motion shows only the name).
