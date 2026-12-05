## 1. Data

- [x] 1.1 `TableSettings.handView` (shared/src/table.ts) through the host `settings` action (reducer), the view (server projection, protocol); reducer test
- [x] 1.2 Setups record and apply `handView` (shared/src/setups.ts, reducer apply): `open` when absent; setups round-trip test

## 2. Client

- [x] 2.1 Per-table player choice in localStorage (try/catch) and the effective view helper; unit tests
- [x] 2.2 Hand dock: collapsed bar (header only, chevron), Collapse when empty, manual toggle; stays a drop target
- [x] 2.3 Hover to open while carrying over the collapsed bar; fold back after the drop or leaving
- [x] 2.4 Brief open (2.5 s) when cards arrive while collapsed; a press inside keeps it open until a press outside
- [x] 2.5 Settings sheet: host's table default; every player's "My hand" choice

- [x] 2.6 Fold away the player chips and area tabs from a top-line button, remembered per table on this device

## 3. Tests

- [x] 3.1 e2e (phone): chevron collapses and reopens; table default Collapse when empty; my choice wins and survives a reload; drop on the collapsed bar with the lens; a deal opens it briefly; the players and areas fold away and stay folded after a reload (a setup carrying the view is covered by the shared apply-setup test)
- [x] 3.2 Run `npm test` and `npx playwright test --trace off`
