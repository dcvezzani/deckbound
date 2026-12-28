## Context

The deck editor (`client/src/pages/DeckEditor.tsx`) keeps a draft `DeckContent` and a `selected` set of card ids; the selection bar applies `update((c) => …)` to the draft (Set count, Remove). A card is `CardDef` (`shared/src/cards.ts`): name, description, frontImageId, backImageId, count, metadata (key → text | number | boolean | list), abilities, custom. The deck has `propertyTemplate` (suggested keys and types).

## Goals / Non-Goals

**Goals:** edit name, description, back, copies and properties of many cards in one sheet; show shared vs mixed; apply only what was touched; stay inside the draft.

**Non-Goals:** front artwork, abilities, private made cards' faces (`custom`), editing across decks, server changes.

## Decisions

- **Pure helper `client/src/deck/bulkEdit.ts`.**
  - `summarize(cards)` → per field `{ value } | 'mixed'` (description `undefined` counts as a value); for properties, every key across the cards with `{ value | 'mixed', type | 'mixed', have: n }`.
  - `BulkPatch = { name?: { text, number: boolean }, description?: string | null, back?: string | null, count?: number, setProps?: Record<key, MetaValue>, removeProps?: key[] }` (`back: null` = use deck back; `description: null` or '' = none).
  - `applyBulk(cards, ids, patch)` maps the cards in list order; Number them gives "<text> 1…N" by position among the selected cards in the list. Unit tests cover each field, numbering order, set/remove props, untouched fields.
- **Sheet `BulkEdit`** in DeckEditor.tsx, title "Edit N cards". Each field starts showing the shared value or a "Mixed" placeholder; editing a field marks it dirty (only dirty fields go into the patch). Back uses `ImagePicker` plus a **Use deck back** button. Property rows reuse the card form's typed value inputs; each row has ✕ (remove from all) and shows "N of M have it" when not all do; **+ Add property** offers the deck's `propertyTemplate` keys first. Apply is "Apply to N cards"; invalid copies (not an integer 1–500) shows the existing error toast. Selection is kept after applying.
- **Selection bar** loses the count input and Set count; gains Edit… first. Fits a phone (375 px) on one or two lines.
- **Property type conflicts**: setting a key uses the type chosen in its row; cards that had another type for that key take the new type and value.

## Risks / Trade-offs

- A large selection (up to 1000 cards) → `applyBulk` is linear; fine.
- Owners may expect Set count in the bar → the Copies field is the first numeric field in the sheet; e2e covers it.

## Auto-crop fronts (added after the first deploy)

- **Server:** `POST /api/library/images/:id/autocrop` (owner only, like `/edit`). For the player's library entry with an original: runs `images.autocropSource(sourceId)`; with a box, renders it (`renderEdit`, fit 'contain'), adds "<base> (edited)" with the source and crop (as `editImage` does) and answers `{ image: LibraryImage }`; with no card found answers `{ image: null }`; with no original 409 `NO_ORIGINAL`. The client calls it one front at a time (a few in parallel).
- **Which fronts:** the sheet loads the library (`fetchLibrary`) and sorts the selected cards' distinct `frontImageId`s into: *can crop* (entry with `original`, no `edit`), *edited* (entry with `original` and an `edit`), *no original* (no entry, or entry without `original`). Cards with no front are ignored. Two cards sharing a front are cropped once.
- **The prompt:** ticking Auto-crop fronts while *edited* is not empty shows a radio group "N of these fronts were already edited by hand": "Skip them: keep my crops" / "Re-crop them with Auto-crop"; Apply is refused until one is chosen. With *edited* empty, no prompt.
- **Applying:** the field patch is applied to the draft first; then the crops run (Apply shows "Cropping N of M…" and the sheet stays open until they finish), and each card whose front was cropped gets the new image id in one more draft update. The toast or result line reads "Auto-cropped N fronts", adding "; K kept your crops", "; J have no original", "; L no card found" as they apply.
- **Undo:** the new library images stay in the library; Discard puts the cards' old fronts back.

## As built

- The helper lives in `client/src/lib/bulkEdit.ts` (beside `cardPins.ts`, whose `toRows`/`fromRows` it reuses), not `client/src/deck/`, which holds table code. 9 unit tests.
- The sheet is `client/src/components/BulkEdit.tsx` (dialog "Edit cards", heading "Edit N cards"); it imports `ImagePicker` from the deck editor. A property row shows its key (new rows get a name field), a type select, a value field labelled "Value of <key>", ✕ "Remove <key> from all", and "N of M have it" when not every card has it; removed keys are listed under the rows. The deck's suggested properties not already shown appear as "+ <key>" buttons next to "+ Add property".
- Nothing changed: Apply closes the sheet without touching the draft. Applying toasts "Updated N cards" and keeps the selection.
- Edit… is disabled for archived decks. e2e: `e2e/bulk-card-edit.spec.ts` (2 tests, one on a phone, checking the bar fits); `e2e/decks.spec.ts` bulk count now goes through the sheet.
- Auto-crop fronts (as built): the sheet crops first and then applies everything in one draft update (`onApply(patch, fronts, message)`, where `fronts` maps old front ids to cropped ones and `replaceFronts` swaps them on the selected cards), rather than two updates. Cancel and Apply are disabled while cropping. A front whose crop fails with an error (e.g. its original was just deleted) counts as "no original". The result goes in the toast. Re-cropping an image whose crop matches its existing edit gives the same image. Helpers `sortFronts`, `replaceFronts` and `cropResult` are in `client/src/lib/bulkEdit.ts` (3 more unit tests); the endpoint's server test is in `server/test/card-image-crop-box.test.ts`; e2e: the third test in `e2e/bulk-card-edit.spec.ts`.
