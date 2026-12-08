## 1. Data

- [ ] 1.1 `moved?: number` on `LogEntry` (shared/src/table.ts) and `LogView` (shared/src/protocol.ts); projection copies it (server/src/projection.ts)
- [ ] 1.2 `logMove` sets it for plain `moved` entries and multi-zone moves (shared/src/reducer.ts)
- [ ] 1.3 Reducer tests: a move from a table zone and a two-card move set `moved`; a play sets `played` only; took and passed set neither

## 2. Client

- [ ] 2.1 Log panel: outlined grey MOVED pill with ×n (DeckTable.tsx, styles.css)

## 3. Tests

- [ ] 3.1 e2e: a move between table zones shows MOVED; a play from the hand shows PLAYED and the count
- [ ] 3.2 Run `npm test` and `npx playwright test --trace off`
