## 1. Server

- [ ] 1.1 `POST /api/library/images/:id/uncropped`: reuse an uncropped entry with the same original, or render the whole original; 409 without an original; not the owner 404
- [ ] 1.2 Server tests

## 2. Client

- [ ] 2.1 `bulkEdit.ts`: reset result wording; unit tests
- [ ] 2.2 `BulkEdit.tsx`: Front artwork radio (Leave / Auto-crop fronts / Reset fronts), counts per choice, Skip / Re-crop only for Auto-crop, progress, result; fronts replaced in the draft

## 3. Tests

- [ ] 3.1 e2e: reset auto-cropped fronts (uncropped image reused), skipped fronts counted, crop again after a reset; update the Auto-crop fronts test for the radio
- [ ] 3.2 Run lint, `npm test` and the full e2e suite
