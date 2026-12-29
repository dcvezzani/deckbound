## Why

A dice zone takes a lot of room on a phone. Its Compact setting only makes the dice a little smaller: names, the last roll and the Roll buttons keep their full size. And unlike other zones, tapping a dice zone's header offers none of the zone's actions.

## What Changes

- A **compact** dice zone shows only its dice, small and close together, without names, last roll or the row of buttons. Dice keep their shape, colors and what they read, and can still be picked.
- A compact zone's header line has a small **Roll** button; holding it rolls for another player.
- The **header menu** of every dice zone, compact or not, offers Roll, Roll for… and Use table default, and shows the dice with their names and the last roll.
- A dice zone that isn't compact keeps its actions under the dice, as now.
- Dice zones already set to Compact take the new look.

## Capabilities

### New Capabilities

### Modified Capabilities
- `dice`: a compact look, and the zone's actions in its header menu.

## Impact

- Client: `client/src/deck/DiceZone.tsx` (the Roll button and actions become shared pieces), `ZoneBox` and `ZoneSheet` in `client/src/deck/DeckTable.tsx`, `deck.css`.
- No change to the server, the actions or stored tables.
- Tests: e2e on a phone with two players.
