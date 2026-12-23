## 1. Shared

- [x] 1.1 `zonesDuplicate`: copies after each original, numbered names, per-player copies, one log line; undoable
- [x] 1.2 `zonesEdit`: shared settings, kind (all-or-nothing check), Name as numbering, one log line; undoable
- [x] 1.3 `zonesRemoveEmpty`: re-check and remove, skipping text, counters and deck homes; undoable
- [x] 1.4 Unit tests for each, including undo, kind refusal and naming

## 2. Client

- [x] 2.1 Selection bar: Duplicate (1+), Edit… (2+)
- [x] 2.2 Edit together sheet: shared settings with Mixed, Kind with warning, Name as
- [x] 2.3 Remove empty zones: banner button, confirm sheet listing zones and other areas

## 3. Tests

- [x] 3.1 e2e: duplicate a zone (numbered, empty), edit two zones together (Mixed kept, a change applied, Name as), remove empty zones (home pile and text kept)
- [x] 3.2 Run lint, `npm test` and `npx playwright test --trace off`
