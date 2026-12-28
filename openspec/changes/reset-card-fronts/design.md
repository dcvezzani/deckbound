## Context

`BulkEdit.tsx` loads the library and sorts the selected cards' fronts (`sortFronts`) into can crop (original, no edit), edited (original and an edit) and no original, then crops through `POST /api/library/images/:id/autocrop`. A library entry carries `source_id` (its original) and `edit_json` (its crop); an upload adds an entry with the source and no edit, unless Auto-crop on import added only the cropped one.

## Goals / Non-Goals

**Goals:** reset many fronts to the uncropped photo in one step; reuse the uncropped library image when it exists; let the owner crop again afterwards.

**Non-Goals:** resetting backs, rotation-only edits as a separate case (a rotated front counts as edited and resets to unrotated), bringing back deleted originals.

## Decisions

- **Server: `POST /api/library/images/:id/uncropped`** (owner only). For the player's entry with an original: if another of the player's entries has the same `source_id` and no edit, answer it; otherwise render the whole original (`renderEdit` with rotate 0, the full picture, fit 'contain'), add it with the source and no edit, named after the entry without " (edited)", and answer it. 409 `NO_ORIGINAL` without an original; an entry with no edit answers itself.
- **Which fronts:** `sortFronts` already gives *edited* (cropped by hand or by Auto-crop: both have an edit), *can crop* (not cropped) and *no original*. Reset applies to *edited*; *can crop* counts as "aren't cropped".
- **The choice:** Front artwork becomes a radio group "Front artwork": Leave as they are / Auto-crop fronts / Reset fronts to the uncropped photo. The counts line follows the choice: for Auto-crop "N can be cropped, M edited by hand, K have no original"; for Reset "N can be reset, M aren't cropped, K have no original". The Skip / Re-crop prompt shows only for Auto-crop. A choice with nothing to do is disabled.
- **Applying:** as for Auto-crop: run the calls two at a time ("Resetting N of M…"), then one draft update with the field patch and the old → new front map. Result: "Reset N fronts", adding "; M aren't cropped", "; K have no original".
- The existing `auto-crop fronts` e2e changes from ticking a checkbox to choosing the radio.

## Risks / Trade-offs

- An image re-made from the original is slightly different from the first upload (the original is kept at up to 2000 px) → it looks the same on a card; the first upload is reused when still in the library.

## As built

- `Library.uncroppedImage()` in `server/src/library.ts`; the whole original is rendered from `image_sources` width and height. Server test in `server/test/card-image-crop-box.test.ts`.
- The Front artwork radio group is labelled "Front artwork"; Auto-crop fronts is disabled with nothing to crop, Reset with nothing cropped. Progress reads "Resetting N of M…". `resetResult` in `client/src/lib/bulkEdit.ts` (1 unit test). e2e: the fourth test in `e2e/bulk-card-edit.spec.ts`; the Auto-crop fronts test works unchanged with the radio.
- Deployed together with the Auto-crop outline fix (`shared/src/autocrop.ts`: rows and columns where the card's edges stand out on both sides count as card).
