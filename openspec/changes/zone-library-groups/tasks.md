## 1. Shared and server

- [x] 1.1 `ZoneGroupSchema` and `SavedDefSchema`; `SavedZone.def` accepts a group
- [x] 1.2 `zonesAdd` action: in order, numbered names on a clash, one log line; area edit; undoable
- [x] 1.3 Server: save and list groups; validation
- [x] 1.4 Unit and server tests

## 2. Client

- [x] 2.1 Save… in the zone selection bar (one zone or a group), with the More… overflow on a phone
- [x] 2.2 Group summaries in the picker and on the Zones page; Add sends `zonesAdd`

## 3. Tests

- [x] 3.1 e2e: save three zones as a group, add it at the table (in order, empty, numbered names), Undo removes all
- [x] 3.2 Run lint, `npm test` and `npx playwright test --trace off`
