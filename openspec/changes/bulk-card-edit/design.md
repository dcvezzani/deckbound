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

## As built

- The helper lives in `client/src/lib/bulkEdit.ts` (beside `cardPins.ts`, whose `toRows`/`fromRows` it reuses), not `client/src/deck/`, which holds table code. 9 unit tests.
- The sheet is `client/src/components/BulkEdit.tsx` (dialog "Edit cards", heading "Edit N cards"); it imports `ImagePicker` from the deck editor. A property row shows its key (new rows get a name field), a type select, a value field labelled "Value of <key>", ✕ "Remove <key> from all", and "N of M have it" when not every card has it; removed keys are listed under the rows. The deck's suggested properties not already shown appear as "+ <key>" buttons next to "+ Add property".
- Nothing changed: Apply closes the sheet without touching the draft. Applying toasts "Updated N cards" and keeps the selection.
- Edit… is disabled for archived decks. e2e: `e2e/bulk-card-edit.spec.ts` (2 tests, one on a phone, checking the bar fits); `e2e/decks.spec.ts` bulk count now goes through the sheet.
