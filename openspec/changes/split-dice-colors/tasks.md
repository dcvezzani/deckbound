## 1. Shared

- [ ] 1.1 Helper that splits the last die off an entry, moving its place in the table default; unit tests
- [ ] 1.2 `diceFrom` on `zoneUpdate`: the reducer moves values and picks, also for one-per-player copies; tests including a reused id and bad maps

## 2. Client

- [ ] 2.1 Different color button in `DiceFields`, with focus on the new row
- [ ] 2.2 The zone edit form keeps the map over several splits and sends it with the save

## 3. Tests

- [ ] 3.1 e2e (phone, two players): split a rolled and picked pair, color it, save; values and picks stay and the roll reads 2d6
- [ ] 3.2 Lint, typechecks and the touched tests (CI runs the full suite)
