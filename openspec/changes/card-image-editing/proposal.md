## Why

Card artwork is often a phone photo of a real card: the card sits on a tablecloth, off-centre, and the upload is fitted whole into the 750×1050 card frame, background and all. There is no way to crop, zoom or move the picture, and the original file is not kept, so even a later editor could only work from the shrunken copy.

## What Changes

- **Originals are kept.** Each new upload or import also stores its original (re-encoded, at most 2000 px on the long side), recorded on the player's library entry and private to them. An image edited from it remembers its original and how it was framed.
- **Edit image…** beside a card's front and back artwork (card form) and on a library image, offered only while that image has an original in the player's library. A crop box with draggable edges over the original and a preview of the result, plus Auto-crop (finds the card against any background that differs clearly from its edge), Rotate 90° and Reset. The result is the crop at its own shape, never stretched, centred in the card shape with transparent space around it. Saving makes a new image ("<name> (edited)") in the library and uses it for the card in the draft; the image it was made from stays. Re-editing an edited image starts from the original with its last framing.
- **Auto-crop on import.** Import images offers Auto-crop each image (on by default; turning it off, remembered on the browser, speeds up importing art that is already edited). Each image where a card stands out joins the library once, cropped to the card, named after its file, with its original and crop kept for Edit image…; others join uncropped. The summary says how many were auto-cropped.
- **Copied cards.** Copying cards or cloning a deck never shares originals (an original can show more of the photo than the card does). A card whose artwork is not in the player's library offers no Edit image… and says: "This image came from another deck. Upload your own image to edit it." The uploader's later edits or deleted originals never change the copier's cards.
- **Deleting originals.** Delete originals… in the deck editor's Images (how many of the deck's images have originals and the space they take, then a confirmation), and Delete original on a library image. The library shows "Originals kept: N (size)". Afterwards decks, tables and images are unchanged but Edit is not offered for those images; a note says to upload again to edit.

## Capabilities

### New Capabilities

### Modified Capabilities

- `image-library`: originals kept for editing; editing an image; deleting originals; copied cards have no originals; auto-crop on import.

## Impact

- `server/src/images.ts`: store originals; render an edit from an original with `sharp`.
- `server/src/db.ts`: migration 9 (`image_sources`; `library_images.source_id`, `library_images.edit_json`).
- `server/src/library.ts`: list fields (has original, framing), edit, delete-original routes; usage totals.
- `client/src/components/ImageEditor.tsx` (new), `client/src/lib/autocrop.ts` (new), `client/src/pages/DeckEditor.tsx`, `client/src/components/ImageLibrary.tsx`.
- Server, unit and e2e tests.
