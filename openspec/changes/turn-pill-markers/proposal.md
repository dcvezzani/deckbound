## Why

With the header collapsed, the player chips are hidden, so the turn pill (Next, or "Sam's turn") is the only sign of the turn order. It says whose turn it is, but not who plays next.

## What Changes

- The collapsed header's turn pill shows two player markers built into it: the active player's marker on the left and the next player's on the right. These are the same initials-on-colour badges used on cards.
- Everyone sees them: the active player as "(D) Next (J)", and everyone else as, e.g., "(S) Sam's turn (D)".
- The next player is the next occupied seat in the current direction, the one Next passes the turn to. The markers follow reversals and turn changes.
- Unchanged: a tap passes the turn (active player) or names whose turn it is (others), a hold offers to switch modes, and the pill with the header visible.

## Capabilities

### New Capabilities

### Modified Capabilities
- `turn-modes`: the collapsed header's turn pill shows the active and the next player's markers.

## Impact

- `shared`: `nextSeat` is exported so the client uses the same rule as the reducer.
- `client/src/deck/DeckTable.tsx` (`ModePill`), `client/src/deck/deck.css`.
- e2e: the collapsed-turn-button test gains marker checks, including after a reversal.
