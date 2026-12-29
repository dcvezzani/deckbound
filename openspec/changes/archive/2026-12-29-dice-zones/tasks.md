## 1. Shared rules

- [x] 1.1 `dice` layout, dice types and ids, `effectivePicks`, `holdsCards`; replace the scattered `counters`/`text` checks in shared, with unit tests
- [x] 1.2 Zone add, edit, bulk edit, duplicate and shared/per-player switching carry dice; counts of 1 to 20; pruning values, preset and picks when dice change
- [x] 1.3 `dicePick`: own picks, null for the default, always allowed, no log, keeps the undo window and history
- [x] 1.4 `diceRoll`: picked or all, `as` another seat, the right per-player copy, the Strict rule, last roll, log text, `roll` animation
- [x] 1.5 Undo and rewind keep picks; rewind restores values
- [x] 1.6 Reducer tests for 1.2 to 1.5, including spectators, unknown dice and replayed draws

## 2. Server

- [x] 2.1 Project dice, values, last roll and picks; server test for two players and a reload

## 3. Setups and zone library

- [x] 3.1 Setups record, validate and apply dice zones without values or picks; tests
- [x] 3.2 Saved zones and groups carry dice; summary on the Zones page; tests

## 4. Client

- [x] 4.1 Use `holdsCards` in the client's `counters`/`text` checks
- [x] 4.2 `DiceFields` in Add zone, Edit zone and the setup editor
- [x] 4.3 `DiceZone`: dice, picking, Use table default, Roll, last roll, tumble with reduced motion
- [x] 4.4 `RollForSheet` from holding Roll, its ▾, another player's copy and the player menu; result message when the copy is off screen

## 5. Tests

- [x] 5.1 e2e (phone, two players): add a dice zone, sticky picks across a reload, table default, roll picked and all, both players see the same values and log line
- [x] 5.2 e2e: roll for an away player from one's own view, on a shared and a one-per-player zone, and from the player menu; Strict refuses and allows as specified
- [x] 5.3 Lint, typechecks and the touched tests (CI runs the full suite)
