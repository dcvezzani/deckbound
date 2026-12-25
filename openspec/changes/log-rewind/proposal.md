## Why

Undo takes back only the actor's own last action, within 10 seconds and before anyone else acts. When a game goes wrong a few moves back (a misdeal, a card played to the wrong zone, then a few more moves), the only fix today is to put every card back by hand.

## What Changes

- Tapping a log entry offers to go back to the table as it was right after that entry. A confirm sheet names the entry and lists, in the log's public wording, the actions that would be undone; Cancel changes nothing.
- Anyone seated may go back; it happens at once on confirming. Everyone is told prominently, and the log records it ("Dave went back to 'Dave flipped the Stock's top', undoing 3 actions").
- The 50 most recent table states can be returned to, one per log entry from an action that changed the table. Seats joining or leaving and decks loaded or removed cannot be rolled back: going back stops at them.
- What comes back: cards, faces, positions, zones, areas, counters and notes. What stays: seats, the log, area edit locks, and Show views whose zone still exists.
- Going back is itself a state (it can be gone back past) and can be undone with Undo for 10 seconds by the player who did it.

## Capabilities

### New Capabilities

### Modified Capabilities

- `table-play`: a new requirement, Going back to a log entry.

## Impact

- `shared/src/reducer.ts` (`TableEngine`): a history of up to 50 table copies keyed by log entry; a `rewind` action; membership changes clear older history.
- `shared/src/table.ts`: the `rewind` action; the view lists which log entries can be gone back to.
- `client/src/deck/DeckTable.tsx`: tappable log entries and the confirm sheet.
- Server memory: up to 50 table copies per open table (held in memory, cleared on restart, like Undo).
- Unit and e2e tests.
