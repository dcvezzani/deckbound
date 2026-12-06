## Why

Some zones always hold cards one way up regardless of how they arrive: a burn pile or crib takes cards face down, a discard or foundation shows them face up. Today players must flip cards after each move. A zone should be able to set the face of the cards placed in it, while by default keeping how cards arrive today.

## What Changes

- A zone setting, **Face on arrival**: Default, Face up or Face down, offered when adding or editing any zone except counter zones and hands; shared with everyone and saved with setups.
- **Default** keeps today's behaviour: cards played out of a hand onto the table turn face up, every other card keeps its face.
- **Face up / Face down**: every card placed in the zone turns that way, whatever the move asked for and wherever it came from (a hand included), by drag, lens, in place, the Move sheet or a multi-zone drop, and when moved within the zone.
- Unchanged: Flip, All face up and All face down still work in the zone afterwards; applying a setup keeps its own face-down and face-up counts; deals (to hands) are not affected.

## Capabilities

### Modified Capabilities
- `table-play`: new requirement for the zone's Face on arrival setting
- `card-handling`: new requirement that a zone's Face on arrival wins over the drop face rules

## Impact

- shared: `Zone.face?: 'up' | 'down'` through `zoneAdd` / `zoneUpdate`, setups (record, expand, apply) and the view (`face: 'default' | 'up' | 'down'`); `doMove` in the reducer applies it.
- server: projection.
- client: Face on arrival select in the Add zone and Edit sheets.
- Tests: reducer (hand and non-hand sources into Default, Face up, Face down zones; within a zone; setup apply keeps its counts), setups round trip; e2e on a phone.
