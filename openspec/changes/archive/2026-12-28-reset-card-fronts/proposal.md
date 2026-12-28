## Why

After Auto-crop fronts, a badly cropped front (the Merchant ship cut in half) can only be fixed one card at a time in Edit image…. Owners want to put several cards' fronts back to the photo they uploaded, then crop again.

## What Changes

- The Edit N cards sheet's Front artwork becomes one choice: **Leave as they are** (default), **Auto-crop fronts** (as today, with its Skip / Re-crop prompt), or **Reset fronts to the uncropped photo**.
- Reset shows how many fronts it applies to ("6 can be reset, 2 aren't cropped, 1 has no original"). Applying puts each cropped front back to its whole original photo (unrotated): the uncropped library image when it is still there, otherwise one made from the original and named without "(edited)".
- Fronts that are not cropped, or have no original, stay. The result says how many were reset and skipped. It is part of the draft (Discard undoes it); the cropped images stay in the library.

## Capabilities

### New Capabilities

### Modified Capabilities
- `deck-library`: editing several cards gains Reset fronts; Auto-crop fronts becomes one of the Front artwork choices.

## Impact

- Server: `POST /api/library/images/:id/uncropped` in `server/src/library.ts` (reuses `images.renderEdit`).
- Client: `client/src/lib/bulkEdit.ts` (front sorting for reset, result wording), `client/src/components/BulkEdit.tsx` (Front artwork choice).
- Tests: server test, unit tests, `e2e/bulk-card-edit.spec.ts`.
