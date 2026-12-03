# Tasks

## 1. Compact zones

- [x] 1.1 Add `compact` to zones (`zoneAdd`, `zoneUpdate` for every copy, `ZoneView`, setups' zone definitions and save-table-as-setup); verify a reducer test sets and clears it on a per-player zone's copies
- [x] 1.2 Render compact zones small and fit-width, with a Compact option in the Add zone and Edit zone sheets; verify in the browser at phone width that seven compact columns fit in one or two rows

## 2. By-player block

- [x] 2.1 Merge consecutive every-player slots into one by-player block (row per seat with color strip, name and hand count; compact columns per zone; edit controls per slot); verify an e2e scenario with P1 to P7 every-player in one area where a card dropped on Sally's P3 lands there

## 3. Show several zones at once

- [x] 3.1 Let the Show-zones sheet tick several zones with one copies choice and add them in order; verify an e2e scenario shows P1, P2 and P3 from another area at once

## 4. Integration

- [x] 4.1 Run `npm run lint`, `npm test` and `npm run test:e2e` and verify all pass

## Workflow follow-up

- Areas in setups must also save compact zones and every-player runs.
- Archive the change after it is deployed and checked.
