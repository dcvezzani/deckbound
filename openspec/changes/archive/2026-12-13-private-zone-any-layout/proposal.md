## Why

A setup's private-cards zone must be a pile. At a table, players can change "Private cards" to a spread (or a column), and saving that table as a setup records the spread, which the setup editor then refuses ("must be a per-seat pile to hold private cards"). The editor also greys out that zone's layout, so the setup can't be fixed or saved. Nothing about private cards needs a pile.

## What Changes

- A setup's private-cards zone may use any layout that holds cards: Pile, Spread, Column or Free. Text and Counters stay excluded.
- The setup editor's layout dropdown works for the private zone, offering only those four layouts.
- The other rules stay: one per player, dealt nothing, not a deck's home.
- Applying the setup gives each player their private cards in a zone of that layout.

## Capabilities

### New Capabilities

### Modified Capabilities

- `table-setups`: the private-cards zone may be any card layout.

## Impact

- `shared/src/setups.ts`: `checkSetup` accepts pile, spread, column and free for the private zone; the message names the allowed layouts.
- `client/src/pages/Setups.tsx`: the private zone's layout dropdown is enabled, without Text.
- No reducer or server change: applying already uses the zone's layout, and pulling in already homes cards in the owner's copy.
