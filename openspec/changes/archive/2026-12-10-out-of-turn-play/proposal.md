## Why

In turn-based mode only the active player may touch shared zones, so games where other players answer on someone else's turn (a spell played onto Table, rebuffs played onto it by the players it attacks) cannot be played without switching to real-time. And when several players put cards on the same zone, nothing on the table shows who played which card.

## What Changes

- **Turn rule setting (host):** Relaxed (default) or Strict. Relaxed: in turn-based mode anyone seated may act on shared zones and other players' zones at any time; the turn still shows whose turn it is, and Next/I'm done and Make it their turn work as today. Strict: today's rule (only the active player changes shared zones or others' zones).
- **Who played it:** each card remembers the seat that last moved it into its current zone. Cards in shared and per-player zones (not hands, not stacked piles) show a small badge with that player's initials in their seat color. A player never sees the badge on cards they placed themselves. Moving a card within its zone keeps the badge; dealing, applying a setup, and shuffles leave cards unbadged.
- **Setups** record the turn rule when it is Strict and apply it.
- No "ask to take": taking stays as today.

## Capabilities

### New Capabilities

### Modified Capabilities
- `turn-modes`: the turn rule setting; Relaxed lets everyone act at any time in turn-based mode.
- `table-play`: who-played badges on cards in zones.
- `table-setups`: setups carry the turn rule.

## Impact

- shared/src/table.ts: `TableSettings.turnRule?: 'strict'` (missing = relaxed) and the `settings` action; `CardInst.by?: seatId`.
- shared/src/reducer.ts: the turn check honours the rule; moves set `by` (to the actor's seat) when a card changes zone; deal/apply/shuffle/gather clear it.
- server/src/projection.ts: `CardView.by` (seat id) for cards outside hands.
- client: the host's Turn rule control in table settings; the badge on cards (client/src/deck), hidden for one's own seat.
- shared/src/setups.ts: `turnRule` in setup content, recorded and applied.
- Existing tables become Relaxed (tables are short-lived; the host can switch to Strict).
