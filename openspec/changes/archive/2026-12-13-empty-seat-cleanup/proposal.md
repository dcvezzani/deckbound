## Why

When a player leaves or is removed at a table with a fixed seat count, their seat stays. It keeps its row in player-by-player areas (labelled with the last name that sat there) and its copies of every per-player zone. If any of those copies hold cards, for example a character card in another area, lowering the seat count fails with "That seat still holds cards" and doesn't say where. The "left with cards in hand" banner mentions only the hand, and once it's dismissed there's no way to empty the seat. Kicking a real player also leaves their private cards behind, which the host must remove separately.

## What Changes

- **Empty rows hidden (A).** In player-by-player areas, a seat with no player and no cards in any of its zones gets no row. The row returns when someone sits there or cards arrive in it.
- **Private cards with the player (B).** When the host kicks a seated player who has private cards on the table, the confirm offers "Also remove their private cards" (on by default). Guests keep losing theirs automatically.
- **Clear a seat (D).**
  - Table settings lists each empty seat that still holds cards, with "Clear <name>'s seat": every card in the seat (hand and per-player copies) goes to a pile the host chooses.
  - The "left with cards" banner says "left with cards at their seat" and its Return action uses the same clearing, so per-player copies are emptied too.
  - Lowering the seat count removes empty seats without cards first; when that isn't enough, the refusal names where the cards are ("Bill's seat still holds cards in Characters › P1").

## Capabilities

### New Capabilities

### Modified Capabilities

- `lobby`: clearing an empty seat; a clearer seat-count refusal; kicking can remove private cards.
- `table-areas`: empty seats' rows are hidden.
- `private-cards`: removing a player can remove their private cards.

## Impact

- `shared/src/reducer.ts`: `applySeatLimit` checks every zone of a seat and names the first that holds cards; new `clearSeat` action (host) moving a seat's cards to a zone; `resolveVacated` reuses it.
- `shared/src/table.ts` / `protocol.ts`: `clearSeat`; `table.kick` gains `withPrivate`.
- `server/src/hub.ts`: kick unloads the player's private deck when asked.
- Client: player-row filter for empty seats; Table settings list of empty seats holding cards; kick confirm with the checkbox; banner wording.
