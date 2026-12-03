# Proposal

## Why

Moving cards out of another player's hand or per-player zone still asks that player for permission, but the new table screen has no prompt to answer it, so the request silently expires and the cards never move. Deckbound's principle is trust over permission (as with Show): anyone may take cards, and everyone can see that they did.

## What Changes

- Moving or drawing cards out of another player's hand or per-player zone happens at once, with no request to the owner.
- The move is recorded in the table log without naming hidden cards, and the owner gets a notice ("Alex took a card from your hand").
- On the table screen, a player can select and drag cards out of another player's hand while viewing that player's side, whether the cards show their faces (with Show) or their backs.
- **BREAKING (protocol)**: the server no longer creates take requests; the take-request answer action and the request expiry for takes are removed. Tables saved with pending take requests drop them on load.
- Unchanged: flipping, rotating, reversing or shuffling cards in another player's hand or per-player zone is still refused (taking is allowed, rearranging someone else's cards is not). The turn-based rule still applies: out of turn, a player may only change their own hand.

## Capabilities

### New Capabilities

(none)

### Modified Capabilities

- `table-play`: "Moving cards" no longer asks the owner first; taking from another player is immediate, logged and notified.
- `card-handling`: "Tap to select" allows selecting cards in another player's hand while viewing their side, so they can be dragged out.

## Impact

- `shared/src/reducer.ts`: the move and draw paths stop creating take requests; take-request handling and expiry go away; old pending requests are cleared on migration.
- `shared/src/table.ts`, `shared/src/protocol.ts`: take request types, the `respondTake` action and take entries in the request view are removed (see-hand requests are already unused by the client and are out of scope here).
- `server/src/tables.ts`, `server/src/projection.ts`: no expiry timer or projection for take requests.
- `client/src/deck/gestures.ts`, `client/src/deck/DeckTable.tsx`: cards in another player's hand become selectable and draggable; the hand owner sees a notice.
- Tests: reducer and server tests for take requests are replaced by tests for immediate taking; an e2e check that a card dragged out of another player's hand lands where it is dropped.
