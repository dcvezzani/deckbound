## 1. Helper

- [ ] 1.1 `client/src/deck/bulkEdit.ts`: `summarize`, `BulkPatch`, `applyBulk` (name and numbering, description, back / deck back, count, set and remove properties)
- [ ] 1.2 Unit tests: each field, numbering in list order, mixed vs shared, untouched fields unchanged

## 2. Deck editor

- [ ] 2.1 Selection bar: Edit…, Remove, Select all, Clear (count box and Set count removed); fits a phone
- [ ] 2.2 `BulkEdit` sheet: fields with shared/"Mixed", dirty tracking, Number them, Use deck back, property rows (set, ✕, "N of M have it", + Add property with template keys), Apply to N cards
- [ ] 2.3 Apply updates the draft (Unsaved; Discard undoes)

## 3. Tests

- [ ] 3.1 e2e `bulk-card-edit.spec.ts`: rename and number, set and remove a property, use deck back, copies; Discard undoes
- [ ] 3.2 Update `e2e/decks.spec.ts` bulk count step to use the sheet
- [ ] 3.3 Run lint, `npm test` and the full e2e suite
