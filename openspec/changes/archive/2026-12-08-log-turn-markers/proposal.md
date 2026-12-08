## Why

In the table log, "played" entries look the same as every other line, so it is hard to see how many cards a player has played and where one player's turn ends and the next begins.

## What Changes

- Each "played" entry (cards moved from the actor's own hand to a non-hand zone) carries the number of cards it played, and the Log panel shows it as a coloured PLAYED tag (with "×n" when more than one card).
- After a turn change, the tag also shows a running count of the cards that player has played since then ("3 this turn").
- Turn entries (kind `turn`: "Sam's turn", "Dave gave the turn to Sam", skip, reverse, mode switches) are drawn as full-width dividers. The running counts reset at each divider.
- No change to how turns are handed over: the next player is still chosen by press-and-hold on their player chip ("Make it X's turn") or End turn, in turn-based mode. In real-time mode no turn entries are written, so the log shows PLAYED tags (with ×n) but no dividers or running counts.

## Capabilities

### New Capabilities

### Modified Capabilities
- `table-play`: the Table log highlights plays and marks turn changes.

## Impact

- shared/src/table.ts (`LogEntry.played?: number`), shared/src/reducer.ts (move log sets it).
- client/src/deck/DeckTable.tsx (Log panel rendering), client/src/styles.css (tag and divider styles).
- Room chat's card-action lines are unchanged.
