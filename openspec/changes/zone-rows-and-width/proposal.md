## Why

The zone Edit sheet offers "Start a new row" and a Width (fit, half, full), and both are saved, but the Deckbound table ignores them: every zone just wraps in one flex row. So a player cannot put Solitaire's seven columns on their own line. Even then, seven compact columns are too wide for a phone, because the 10 px gap between zones adds 60 px (361 px needed against 343 px of board on a 375 px screen).

## What Changes

- A zone marked "Start a new row" begins a new line in its area.
- A zone's width is honoured: fit takes only the room its cards need, half takes half the row, full the whole row. Defaults are unchanged in meaning (piles and columns fit, other zones full); non-compact columns now really take only their room instead of a third of the row.
- Compact zones next to each other sit with a tight 4 px gap, as in player rows, so seven compact columns fit across a phone.
- Zones inside a "by player" row keep that row's own grid; new row and width apply to the row block, not inside it.
- No new controls: the existing Edit sheet settings are the controls.

## Capabilities

### Modified Capabilities
- `table-play`: Zone layout (new rows and widths honoured; seven compact columns fit one line on a phone)

## Impact

- client/src/deck/DeckTable.tsx (zone rendering in an area), client/src/deck/deck.css; e2e checks.
