## Context

- `Images.ingest` (server/src/images.ts) validates PNG, JPEG or WebP up to 10 MB, fits it into 750×1050 (`fit: 'contain'`, transparent bands) and stores it content-addressed (`<sha256>.webp` plus a thumbnail). The original is discarded.
- `library_images (player_id, image_id, name, added_at)` is each player's private library; library routes live in server/src/library.ts. Decks and tables reference image ids, so a new id never affects existing decks or tables.
- Uploads come from the card form (DeckEditor.tsx) and Import images (ImageLibrary.tsx) via `POST /api/images`.

## Decisions

- **Storage (migration 9):** `image_sources (id TEXT PRIMARY KEY, width, height, bytes, created_at)` with files `<id>.src.webp` (sha256 of the re-encoded original, long side ≤ 2000, quality 90, EXIF-rotated). `library_images` gains `source_id TEXT NULL` and `edit_json TEXT NULL` (`{ rotate: 0|90|180|270, x, y, w, h }`, the crop in the rotated original's pixel space). `ingest` returns the source id; the library insert records it. A source file is deleted when its last `library_images.source_id` reference goes (on library delete or Delete original). Images from before this change have no source.
- **Edit endpoint:** `POST /api/library/images/:id/edit { rotate, x, y, w, h }` requires the caller's entry to have a source; with `sharp`: rotate, extract the crop (clamped; areas outside the picture become transparent via extend), resize to 750×1050 (`fill`, the crop is already 5:7), webp; thumbnail; insert into `images` and the caller's library as "<name> (edited)" (trimmed to the name limit, numbered on a clash) with the same `source_id` and the `edit_json`. Returns the new library entry. The edited image's own library row keeps the source, so re-editing starts from the original.
- **Delete originals:** `DELETE /api/library/images/:id/original` and `POST /api/library/originals/delete { deck }` (the images on the deck's draft and current version that the caller's library holds with a source). Both null `source_id`/`edit_json` on the caller's rows sharing those sources and delete unreferenced files. `GET /api/library/images` returns `hasOriginal` and `edit` per entry and `originals: { count, bytes }`; `GET /api/library/originals?deck=` returns the deck's count and bytes for the confirmation.
- **Editor (client/src/components/ImageEditor.tsx):** loads `/api/library/images/:id/original` (owner only) into a canvas-free view: an `<img>` transformed under a fixed 5:7 frame; pointer events for drag, two-finger pinch, a zoom slider (1× = the picture covers the frame, up to 6×; zooming out to "contain" allowed), Rotate 90° and Reset; the crop is computed from the frame in original-pixel space. Saving calls the edit endpoint and sets the card's front or back to the new image id in the draft.
- **Auto-crop (client/src/lib/autocrop.ts):** draw the original at ≤ 400 px on a canvas; sample a 6 px border to get the background's mean colour and spread; mark pixels whose colour distance exceeds max(40, 3σ); take the bounding box of the largest marked region (row/column counts above 2% to ignore specks); pad 1%; then widen or heighten the box to 5:7 around its centre. Pure function on `ImageData`, unit tested with synthetic images.
- **Where Edit shows:** card form front/back artwork and the library tile's actions, when the entry has `hasOriginal`; otherwise the card form shows "The original was deleted. Upload the image again to edit it." for an image in the player's library without an original, and "This image came from another deck. Upload your own image to edit it." for an image not in their library (copied cards, cloned decks). Originals are never shared by copying or cloning: they belong to library entries, which copying does not create.

## Risks / Trade-offs

- Disk: originals roughly double storage per new image until deleted; the library total and the deck cleanup make that visible.
- Auto-crop expects a reasonably even background; on busy backgrounds it may miss and the player adjusts by hand. No perspective correction.
- Shared content-addressed images: originals are per library entry, so one player deleting theirs never affects another's.

## Auto-crop on import (added after the first deploy)

- `autocrop` moves to `shared/src/autocrop.ts` (pure, no DOM) so the server and the editor run the same code; client/src/lib/autocrop.ts re-exports it.
- `POST /api/images` takes an optional `autocrop` form field. When set, after storing the original the server reads it at ≤ 400 px as raw RGBA with `sharp`, runs `autocrop`, scales the box to the original's pixels and renders it with `renderEdit`; the library gets only that image (named after the file, `source_id` and `edit_json` recorded) and the response carries `autocropped: true`. With no card found, or the flag off, the image joins as before. The uncropped card image is not added to the library (it is collected like any unreferenced upload).
- Import images (ImageLibrary.tsx `ImportImages`) shows an "Auto-crop each image" checkbox, checked unless `localStorage['dk-import-autocrop'] === 'off'`; `importFiles` passes the flag to `uploadImage`, counts `autocropped`, and the summary reads "Imported N images, M auto-cropped".

## Crop box (revised after the first deploy)

- The fixed-frame editor could only keep whatever fell inside a 5:7 frame, so a card narrower than 5:7 always showed background at its sides. The editor now shows the whole (rotated) original fitted to the sheet with a crop box over it: the area outside is dimmed; each edge has a large touch handle (drag one edge), the corners move two edges, and dragging inside the box moves it. Pinch or the slider zooms the view (dragging outside the box pans) for precise edges on a phone. A preview beside or below shows the result on a checkerboard.
- `ImageEdit` gains `fit: 'contain' | 'fill'` (missing = `'fill'`, edits saved by the first deploy). The editor always sends `'contain'` with a crop clamped inside the picture; `renderEdit` then extracts the crop and resizes it with `fit: 'contain'` and a transparent background, centred in 750×1050. Re-editing an older `'fill'` edit opens its box (clamped to the picture) and saves as `'contain'`.
- Auto-crop returns the card's tight box (1% margin, not widened to 5:7). It sets the crop box; with no card found the box stays and the note says to frame it by hand. Auto-crop on import renders the same tight box with `'contain'`.
- Backgrounds: tests cover a woven cloth, white paper, a dark desk and wood-grain stripes with a contrasting card edge, and a card whose edge matches the background (not found).

## As built

- Deleting originals uses one endpoint, `POST /api/library/originals/delete { images }`; the deck editor sends the images its live (possibly unsaved) content uses. Counts and sizes are worked out on the client from `GET /api/library/images`, whose entries carry `original: { id, bytes } | null` and `edit`; there is no separate totals endpoint.
- Images that come from a deck file import are stored without an original (`ingest(..., keepSource = false)`): they are already card art. Originals no library entry refers to are also swept by the hourly cleanup after an hour's grace.
- An edited image's name strips an existing " (edited)" before adding it, so re-edits stay "IMG_0963 (edited)"; library names are not unique.
- The card form's note for an image in the library without an original reads "The original isn't kept for this image. Upload it again to edit it." (it also covers images uploaded before this change).
- The editor positions an `<img>` under the frame with CSS transforms; Auto-crop draws the rotated original at ≤ 400 px on a canvas and runs `autocrop`. Mouse wheel zooms on desktop.
- e2e image-library: its `Delete` lookups are now exact, since the image sheet also has Delete original.
- Auto-crop fix (after the first deploy): on a real photo whose card nearly filled the frame, the edge strip took in the card, so the mean/standard-deviation background estimate became yellowish with a huge spread and nothing could stand out ("No card found"). It now blurs 3×3 first (woven cloth reads as one colour), takes the median colour of a 3 px edge strip and the median spread from it (limit 4× spread, between 36 and 110), and keeps rows and columns at least 15% as full as the fullest one, joining runs across gaps up to 4% (pale stretches of the card that match the cloth), then takes the longest stretch.
