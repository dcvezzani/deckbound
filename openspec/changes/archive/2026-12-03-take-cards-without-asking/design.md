# Design

## Context

Taking from another player goes through `needsConsent` / `makeRequest` in `shared/src/reducer.ts` (the `move` action and the `draw` action when the source is another player's zone). A request waits for `respondTake` or expires after `REQUEST_TTL_MS` (`requestExpire`, scheduled by `server/src/tables.ts`), and pending requests are projected as `RequestView` entries of kind `take`. The new table screen renders no prompt, so requests always expire. On the client, `canHandle` in `client/src/deck/gestures.ts` forbids touching cards in another player's hand.

## Goals / Non-Goals

**Goals:**
- A move or draw out of another player's zone applies immediately, with a log entry that hides card identities from those who cannot see them, and a notice to the owner.
- Cards in another player's hand can be selected and dragged on the table screen.

**Non-Goals:**
- Flipping, rotating, reversing or shuffling another player's cards in place stays refused (`isOthersOwned` checks remain).
- See-hand requests (`seeAsk`/`seeRespond`) are unused since Show; removing them is a separate cleanup.
- The open-hands setting keeps its current meaning; it no longer affects taking because taking is always allowed.

## Decisions

- **Delete the take-request path rather than auto-approving it.** Remove `needsConsent`, `makeRequest`, the `respondTake` case, `requestExpire` handling for takes, `TakeRequest`, the `requests` field's take entries and their projection. Auto-approving would keep dead protocol surface and an expiry timer. Alternative considered: keep requests behind a table setting; rejected because the product decision is "no permission needed".
- **Log wording.** When the source is another player's zone, `logMove` words it as "Alex took a card from Sam's hand" (count only, plus names for cards visible to everyone), with `privateText` naming the cards for the taker and for the owner (both could see them). `draw` from another player's zone uses the same wording.
- **Owner notice on the client.** The hand owner's client already receives the log; `DeckTable`'s log watcher shows a prominent notice for an action entry by another player whose viewer-specific text says "from your hand" or "from your <zone>". This needs no new protocol. Alternative: a dedicated server event; rejected as unnecessary.
- **Client gestures.** `canHandle` allows another player's hand when the viewer is seated (not a spectator). The selection toolbar hides Flip, Rotate and Reverse when the selection is in another player's zone (they would be refused) and keeps Clear.
- **Migration.** `migrateState` sets `requests` to `[]` so tables saved with pending takes load cleanly. The field stays in `TableState` as an always-empty array for one release to keep stored tables valid, or is removed together with its readers; removing it is preferred if no reader remains.

## Risks / Trade-offs

- [A player can grab cards by mistake from another hand] → Undo already covers the last action within 10 seconds, and the owner is notified at once.
- [Old clients send `respondTake`] → The server rejects unknown actions with a validation error; only the new client is deployed, and it never sends it.
