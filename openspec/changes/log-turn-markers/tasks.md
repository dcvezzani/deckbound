## 1. Data

- [x] 1.1 `LogEntry.played?: number` (shared/src/table.ts); the move logger sets it to the card count for `played` entries (shared/src/reducer.ts)
- [x] 1.2 Reducer tests: a play from hand sets `played`; a move from a pile or into a hand does not

## 2. Client

- [x] 2.1 Helper that walks the log and returns per-entry "this turn" counts, resetting at `turn` entries, with unit tests
- [x] 2.2 Log panel: PLAYED pill with ×n and "k this turn"; turn entries as dividers (DeckTable.tsx, styles.css)

## 3. Tests

- [x] 3.1 e2e: in turn-based mode, play cards, hand the turn over by chip hold, check the divider and tags
- [x] 3.2 Run `npm test` and `npx playwright test --trace off`
