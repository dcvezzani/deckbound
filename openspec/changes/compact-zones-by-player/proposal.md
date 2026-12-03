# Proposal

## Why

Zones are all drawn at one card size, so an area showing seven per-player zones (P1 to P7) needs several screens, and every-player copies are grouped by zone, one tall block per zone. Players want the whole table at a glance, grouped by player as thirsty_bottle's Overview was, and an easy way to put several zones from one area into another.

## What Changes

- Zones can be **compact**: small cards and only the width they need, so several fit side by side. Set when adding or editing a zone.
- Consecutive every-player zones in an area are shown **by player**: one row per player (color strip, name, hand count), each with that player's copy of every zone in the run as compact columns. Each column is its own zone for dropping and handling. A single every-player zone is shown the same way.
- **Show zones from another area** lets the editor tick several zones at once, with one copies choice for the per-player ones, and add them together in order.

## Capabilities

### New Capabilities

(none)

### Modified Capabilities

- `table-areas`: "Every player's copies together" becomes the by-player layout; "Editing an area's zones" adds compact zones and showing several zones at once.
- `table-play`: "Zone layout" covers compact zones.

## Impact

- `shared/src/table.ts`, `shared/src/reducer.ts`, `shared/src/protocol.ts`, `server/src/projection.ts`, `shared/src/setups.ts`: a `compact` flag on zones (`zoneAdd`, `zoneUpdate`, zone view, setups' zone definitions and save-table-as-setup).
- `client/src/deck/store.ts`, `client/src/deck/DeckTable.tsx`, `client/src/deck/deck.css`: compact rendering, merging consecutive every-player slots into one by-player block, a multi-select Show-zones sheet.
- Tests: reducer test for `compact`; e2e scenarios for a by-player block of P1 to P7 with a drop into one player's P3, and for showing three zones at once.
