## 1. Shared

- [x] 1.1 Helper that splits the last die off an entry, moving its place in the table default; unit tests
- [x] 1.2 `diceFrom` on `zoneUpdate`: the reducer moves values and picks, also for one-per-player copies; tests including a reused id and bad maps

## 2. Client

- [x] 2.1 Different color button in `DiceFields`, with focus on the new row
- [x] 2.2 The zone edit form keeps the map over several splits and sends it with the save

## 3. Tests

- [x] 3.1 e2e (phone, two players): split a rolled and picked pair, color it, save; values and picks stay and the roll reads 2d6
- [x] 3.2 Lint, typechecks and the touched tests (CI runs the full suite)
