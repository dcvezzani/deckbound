## 1. Data

- [ ] 1.1 `zonesMove` in the action schema (shared/src/table.ts) and the reducer: step (with gathering), index, other area (skipping slots it already shows); areas touched for the lock check include the destination; one log line
- [ ] 1.2 Reducer tests: step earlier and later, gathering scattered picks, at the edges, place before a zone / start / end, other area (order, duplicates, a zone with no other area), lock refused by another editor, one Undo

## 2. Client

- [ ] 2.1 `zoneSel` in the deck store; in edit mode a header tap toggles a zone; gold outline; cleared on leaving edit mode, changing area, or moving to another area
- [ ] 2.2 Zone selection bar (count, ←, →, Move to…, Clear) and the Move to… sheet (start, end, before each zone, other areas)

## 3. Tests

- [ ] 3.1 e2e (phone): select two zones and step earlier; gather scattered picks; Move to before a zone; Move to another area; one Undo
- [ ] 3.2 Run `npm test` and `npx playwright test --trace off`
