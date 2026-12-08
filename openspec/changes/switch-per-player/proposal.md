## Why

"One per player" can only be chosen when adding a zone. A zone made shared by mistake (like a Character spread meant for every player) cannot be switched; the only way is to empty it, remove it and add it again. The Edit sheet of a per-player zone offers which copies to show and how, which suggests the switch exists when it does not.

## What Changes

- The Edit sheet of a zone (any kind except hands) gets a **One per player** checkbox, ticked for a per-player zone.
- **Shared → one per player:** every seat gets its own copy with the zone's settings; the cards already in the zone go to the editor's own copy, in order. The area shows the copies the editor picks (the copies choice and Show as appear once ticked, as in Add a zone); other areas showing the zone show the viewed player's copy.
- **One per player → shared:** the copies become one shared zone holding every player's cards, gathered one player after another in seat order, each keeping its order. Areas that showed any of the copies show the shared zone.
- The switch is announced like other area edits ("Dave made Character one per player" / "Dave made Character shared").

## Capabilities

### New Capabilities

### Modified Capabilities
- `table-areas`: an existing zone can be switched between shared and one per player from its Edit sheet.

## Impact

- shared/src/table.ts (`zoneSetPerPlayer` action), shared/src/reducer.ts (the switch, slot and as-zones updates, log).
- client/src/deck/DeckTable.tsx (`ZoneEditSheet`: checkbox, copies and Show as when ticked).
- Setups record the zone as it is when saved (unchanged code).
