## 1. Shared and server

- [ ] 1.1 `ZoneGroupSchema` and `SavedDefSchema`; `SavedZone.def` accepts a group
- [ ] 1.2 `zonesAdd` action: in order, numbered names on a clash, one log line; area edit; undoable
- [ ] 1.3 Server: save and list groups; validation
- [ ] 1.4 Unit and server tests

## 2. Client

- [ ] 2.1 Save… in the zone selection bar (one zone or a group), with the More… overflow on a phone
- [ ] 2.2 Group summaries in the picker and on the Zones page; Add sends `zonesAdd`

## 3. Tests

- [ ] 3.1 e2e: save three zones as a group, add it at the table (in order, empty, numbered names), Undo removes all
- [ ] 3.2 Run lint, `npm test` and `npx playwright test --trace off`
