# Proposal

## Why

While viewing another player's side of the table, a player can take cards out of that player's hand, but can only put cards into it by dropping on their chip, which is far from the hand on screen. And only the hand's owner gets a prominent notice; other players have to read the log to learn that cards changed hands, which weakens the trust-over-permission principle.

## What Changes

- While viewing another player's side, their hand row is a drop target like any zone: drop on it to put cards at the end, or hold to open the lens and choose the spot.
- Every move of cards into or out of a player's hand by someone else (taking, giving through a chip or the hand row, drawing from their hand) is announced to every participant with a prominent notice. The owner's notice names the cards; others' notices name only cards everyone could see.

## Capabilities

### New Capabilities

(none)

### Modified Capabilities

- `player-views`: a new requirement for dropping into another player's hand while viewing their side.
- `table-play`: a new requirement that hand transfers by someone else are announced to everyone.

## Impact

- `client/src/deck/DeckTable.tsx`: the other player's hand row becomes a drop target (`zone:<hand id>`), with lens support; announcements shown for flagged log entries.
- `shared/src/reducer.ts`, `shared/src/table.ts`, `shared/src/protocol.ts`, `server/src/projection.ts`: log entries for hand transfers carry an announce flag, projected to clients.
- Relation: extends `take-cards-without-asking` (owner notice) to everyone; that change should be archived first.
- Tests: reducer test for the flag on take, pass and draw-from-hand entries; e2e scenario dropping into another player's hand row with all players notified.
