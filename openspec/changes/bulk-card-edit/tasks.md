## 1. Helper

- [x] 1.1 `client/src/deck/bulkEdit.ts`: `summarize`, `BulkPatch`, `applyBulk` (name and numbering, description, back / deck back, count, set and remove properties)
- [x] 1.2 Unit tests: each field, numbering in list order, mixed vs shared, untouched fields unchanged

## 2. Deck editor

- [x] 2.1 Selection bar: Edit…, Remove, Select all, Clear (count box and Set count removed); fits a phone
- [x] 2.2 `BulkEdit` sheet: fields with shared/"Mixed", dirty tracking, Number them, Use deck back, property rows (set, ✕, "N of M have it", + Add property with template keys), Apply to N cards
- [x] 2.3 Apply updates the draft (Unsaved; Discard undoes)

## 3. Tests

- [x] 3.1 e2e `bulk-card-edit.spec.ts`: rename and number, set and remove a property, use deck back, copies; Discard undoes
- [x] 3.2 Update `e2e/decks.spec.ts` bulk count step to use the sheet
- [x] 3.3 Run lint, `npm test` and the full e2e suite

## 4. Auto-crop fronts

- [x] 4.1 Server: `POST /api/library/images/:id/autocrop` (cropped, no card found, no original, not the owner); server tests
- [x] 4.2 Client helper: sort selected fronts into can crop / edited / no original; unit tests
- [x] 4.3 Sheet: Auto-crop fronts checkbox with counts, Skip / Re-crop prompt when edited fronts are selected, progress while cropping, result counts; fronts replaced in the draft
- [x] 4.4 e2e: crop fronts of imported photos; skip and re-crop an edited front; a front without an original stays; Discard restores the old fronts
- [x] 4.5 Run lint, `npm test` and the full e2e suite

