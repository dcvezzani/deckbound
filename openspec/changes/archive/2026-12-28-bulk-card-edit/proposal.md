## Why

Fixing several cards in a deck means opening each card in turn: renaming a run of imported photos ("IMG_0994", "IMG_0995", …) to "Instructions", giving them a property such as `type = rules`, or pointing them back at the deck's card back. The selection bar can only change the copy count or remove cards.

## What Changes

- The deck editor's selection bar gains **Edit…**, which opens an "Edit N cards" sheet for the selected cards with:
  - **Name**: one name for all, or **Number them** ("Instructions 1", "Instructions 2", … in list order);
  - **Description**: one description for all, or none;
  - **Back artwork**: one back for all, or **Use deck back** (clears their own backs);
  - **Copies**: one count for all;
  - **Properties**: set a key's value on all, remove a key from all, add a key to all (the deck's suggested properties first).
- Each field shows the value the cards share, or "Mixed"; a property also says how many of the cards have it. Only fields the owner changes are applied; the rest keep each card's own value.
- The count box and **Set count** leave the selection bar (Copies is in the sheet). The bar becomes: "N selected", Edit…, Remove, Select all, Clear.
- The edit only changes the draft: the deck shows Unsaved, and Discard undoes it.
- **Auto-crop fronts** (added after the first deploy): crops each selected card's front from its kept original, as Auto-crop on import does, showing how many can be cropped. When some fronts were already edited by hand, the owner chooses to skip or re-crop them. Fronts with no original, or with no card found, stay; the result says how many were cropped and skipped.
- Choosing a front image for many cards, and abilities, are not edited in bulk.

## Capabilities

### New Capabilities

### Modified Capabilities
- `deck-library`: card management gains editing several selected cards at once (name, description, back, copies, properties).

## Impact

- `client/src/pages/DeckEditor.tsx`: selection bar; new `BulkEdit` sheet (reuses `ImagePicker` and the property row inputs of the card form).
- A pure helper (`client/src/deck/bulkEdit.ts`) computing shared/mixed values and applying a patch to cards, with unit tests.
- e2e: `e2e/decks.spec.ts` "Set count" step moves to the sheet; new `e2e/bulk-card-edit.spec.ts`.
- Auto-crop fronts adds `POST /api/library/images/:id/autocrop` (crops a library image from its original; reuses `images.autocropSource` and `renderEdit`). No schema change: the result is ordinary deck content saved as before.
