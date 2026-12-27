## 1. Server

- [ ] 1.1 Migration 9: `image_sources`; `library_images.source_id`, `edit_json`
- [ ] 1.2 Keep originals on ingest; library insert records the source
- [ ] 1.3 Original fetch (owner only), edit endpoint, delete original (one image, a deck), usage totals; unreferenced source files removed
- [ ] 1.4 Server tests: original kept; edit makes a new library image from the original; re-edit keeps the source; delete original removes Edit and the file; privacy; another player's copy of a card gets no original and keeps its image

## 2. Client

- [ ] 2.1 `autocrop.ts` with unit tests on synthetic images
- [ ] 2.2 `ImageEditor` (frame, drag, pinch, slider, Rotate 90°, Reset, Auto-crop, Save)
- [ ] 2.3 Edit image… in the card form (front, back) and the library; the no-original and copied-card notes
- [ ] 2.4 Delete originals… in the deck editor's Images with count and size; Delete original on a library image; "Originals kept" line

## 3. Tests

- [ ] 3.1 e2e: import a photo on a background, Edit image…, Auto-crop, save; the card uses the edited image; re-edit opens the original; Delete originals… removes Edit
- [ ] 3.2 Run lint, `npm test` and `npx playwright test --trace off`
