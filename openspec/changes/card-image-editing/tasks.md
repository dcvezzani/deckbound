## 1. Server

- [x] 1.1 Migration 9: `image_sources`; `library_images.source_id`, `edit_json`
- [x] 1.2 Keep originals on ingest; library insert records the source
- [x] 1.3 Original fetch (owner only), edit endpoint, delete original (one image, a deck), usage totals; unreferenced source files removed
- [x] 1.4 Server tests: original kept; edit makes a new library image from the original; re-edit keeps the source; delete original removes Edit and the file; privacy; another player's copy of a card gets no original and keeps its image

## 2. Client

- [x] 2.1 `autocrop.ts` with unit tests on synthetic images
- [x] 2.2 `ImageEditor` (frame, drag, pinch, slider, Rotate 90°, Reset, Auto-crop, Save)
- [x] 2.3 Edit image… in the card form (front, back) and the library; the no-original and copied-card notes
- [x] 2.4 Delete originals… in the deck editor's Images with count and size; Delete original on a library image; "Originals kept" line

## 3. Tests

- [x] 3.1 e2e: import a photo on a background, Edit image…, Auto-crop, save; the card uses the edited image; re-edit opens the original; Delete originals… removes Edit
- [x] 3.2 Run lint, `npm test` and `npx playwright test --trace off`

## 4. Auto-crop on import

- [ ] 4.1 Move `autocrop` to shared (client re-exports); unit tests follow
- [ ] 4.2 `POST /api/images` `autocrop` flag: crop from the original, one library image with source and crop; server test (on, off, nothing found)
- [ ] 4.3 "Auto-crop each image" checkbox on Import images (on by default, remembered); summary counts auto-cropped
- [ ] 4.4 e2e: import a photo with the option on (cropped, Edit image… framed) and off (uncropped, remembered); run lint, `npm test` and the full e2e suite

## 5. Crop box

- [ ] 5.1 `ImageEdit.fit` ('contain' default for new edits); `renderEdit` contain path with transparent centring; server tests
- [ ] 5.2 Auto-crop returns the tight box; background tests (cloth, white paper, dark desk, wood grain, matching edge)
- [ ] 5.3 Editor: crop box with edge and corner handles, move inside, zoom/pan the view, preview on a checkerboard, Auto-crop sets the box, Rotate 90°, Reset; re-edit opens the saved box
- [ ] 5.4 e2e: Auto-crop then nudge an edge; the saved card shows the crop centred with transparent sides

