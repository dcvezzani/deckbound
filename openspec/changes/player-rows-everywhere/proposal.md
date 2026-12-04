# Proposal

## Why

Every-player zones already show as a bird's-eye view: one row per player, with that player's color, name and hand count, and their zones side by side as compact columns. The other per-player forms do not. "The copy of the player whose side is shown" and a pinned player's copy appear as ordinary full-size zones titled "Dave's P1", so seven columns wrap three to a row. A player's zones should look the same wherever they appear.

## What Changes

- Per-player zones that follow each other in an area show as player rows, whichever copies form they use: the viewed player's copy, a pinned player's copy, or every player's copy.
- The viewed player's copies show as one row for the player whose side is shown. It changes to another player's row when their chip is tapped, as the zones do now.
- A pinned copy joins its player's row. A run that mixes players shows one row per player, in seat order.
- A single per-player zone on its own also shows as a one-zone player row.
- Inside a row, zones carry short titles ("P1"). The row's color strip and name show whose they are, in place of the "Dave's P1" title and the per-zone strip.
- Shared zones are unchanged and still split a run of player zones into separate blocks.

## Capabilities

### New Capabilities

### Modified Capabilities
- `table-areas`: every per-player copies form shows as player rows (previously only every player's copies), and a player's name and color move from each zone to its row.

## Impact

- `client/src/deck/store.ts` (`areaItems`): merge runs of any per-player copies into player blocks; `itemZones` and `areaZones` stay consistent.
- `client/src/deck/DeckTable.tsx`: `PlayersBlock` takes rows built from mixed slot forms, with edit controls per slot.
- Unit tests for `areaItems`; e2e scenarios that look up per-player zones by their old titles in `e2e/deckbound-table.spec.ts`.
