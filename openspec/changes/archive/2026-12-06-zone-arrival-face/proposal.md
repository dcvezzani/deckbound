## Why

Some zones always hold cards one way up regardless of how they arrive: a burn pile or crib takes cards face down, a discard or foundation shows them face up. Today players must flip cards after each move, and a one-off exception (playing a card face down out of a hand, turning a stock card over onto a discard) takes a second action that, for a face-down play, briefly shows the card to everyone. A zone should be able to set the face of the cards placed in it, a player should be able to turn carried cards over for one move, and the carried card should show how it will land.

## What Changes

- A zone setting, **Face on arrival**: Default, Face up or Face down, offered when adding or editing any zone except counter zones and hands; shared with everyone and saved with setups.
- **Default** keeps today's behaviour: cards played out of a hand onto the table turn face up, every other card keeps its face.
- **Face up / Face down**: every card placed in the zone turns that way, whatever the move asked for and wherever it came from (a hand included), by drag, lens, in place, the Move sheet or a multi-zone drop, and when moved within the zone.
- **Turn over while carrying**: while carrying cards from any zone, a Turn over button turns them over for this move (a tap with a second finger; F with a keyboard); it resets with each drag.
- **One order for every move**: a zone's Face on arrival wins; otherwise a card turned over while carrying lands as turned; otherwise the default (played out of a hand: face up; else kept).
- **Landing face shown**: the carried card under the finger shows how it will land over the zone it is over: its back for face down, face up (or, for a card the player cannot see yet, its back marked Face up) for face up.
- Unchanged: Flip, All face up and All face down still work in the zone afterwards; applying a setup keeps its own face-down and face-up counts; deals (to hands) are not affected.

## Capabilities

### Modified Capabilities
- `table-play`: new requirement for the zone's Face on arrival setting
- `card-handling`: new requirements: a zone's Face on arrival wins over the drop face rules; turning carried cards over; the landing face shown while carrying

## Impact

- shared: `Zone.face?: 'up' | 'down'` through `zoneAdd` / `zoneUpdate`, setups (record, expand, apply) and the view (`face: 'default' | 'up' | 'down'`); `doMove` in the reducer applies it.
- server: projection.
- client: Face on arrival select in the Add zone and Edit sheets; a pure landing-face rule shared by the ghost and the drop; the Turn over button and key while carrying; the ghost's landing face; drops send each card's face.
- Tests: reducer (hand and non-hand sources into Default, Face up, Face down zones; within a zone; setup apply keeps its counts), setups round trip; unit tests for the landing-face rule; e2e on a phone.
