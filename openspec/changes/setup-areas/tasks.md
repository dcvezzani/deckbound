## 1. Format, record, expand, apply

- [x] 1.1 `areas` in `SetupContentSchema` and `checkSetup` (shared/src/setups.ts)
- [x] 1.2 `recordSetup` records areas (zones, every copy / one seat by position, Show as)
- [x] 1.3 `expandSetup` carries areas into the plan; `applySetup` builds slots with copies and Show as (shared/src/reducer.ts)
- [x] 1.4 Tests: round trip of a three-area table with a per-player zone shown as every copy as zones and one seat's copy; older setup gives one Main; a zone in no area lands in the first area; a seat position past the players falls back; checkSetup refusals

## 2. Setup editor

- [x] 2.1 Areas section: add, rename, reorder, remove (not the last), tick zones; copies and Show as for ticked per-seat zones; implicit Main for setups without areas
- [x] 2.2 New zones join the first area, removed zones leave every area, "in no area" note in the Zones list

## 3. Tests

- [x] 3.1 e2e: save a table with two areas as a setup, apply it to a new table and see both areas; add an area in the editor, apply, see it
- [x] 3.2 Run `npm test` and `npx playwright test --trace off`
