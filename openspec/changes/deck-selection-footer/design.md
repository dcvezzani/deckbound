## Context

`DeckEditor.tsx` keeps the selection in `selected: Set<string>` and shows a bar (`aria-label="Selection actions"`) above the list. Rows have `move(id, ±1)` and a duplicate that inserts `{...clone, id: newId(), name: "<name> (copy)"}` after the row. The table's `ZoneSelBar` (`client/src/deck/DeckTable.tsx`) moves zones with `groupOrder(slots, picked, to)` from `@vct/shared` and goes compact when `scrollWidth > clientWidth`.

## Decisions

- **Helpers** in `client/src/lib/deckOrder.ts`:
  - `moveCards(cards, ids, to: {step: -1|1} | {index})`: runs `groupOrder` on the card ids and returns the cards in that order.
  - `duplicateCards(cards, ids, newId) → {cards, copies}`: inserts each copy after its original, returns the copies' ids.
  - `moveToIndex`: Before card X = the index of X among the unselected cards (same as `ZonesMoveSheet`).
- **Footer**: `DeckSelFooter` in `DeckEditor.tsx`, `role="toolbar"`, `aria-label="Selection actions"` (so existing tests keep finding it), class `deck-selbar`: `position: fixed; bottom: 0` with safe-area padding, and the page gets bottom padding while it shows so the last row is not hidden. Compact measuring is copied from `ZoneSelBar` (layout effect, reset on resize and when the count changes).
- **Sheets**: Move to… and More… are small modal sheets using the editor's existing dialog styles. Before lists the unselected cards by name.
- **Disabled**: ↑ ↓ compare `moveCards` with the current order, as the zone bar does; all actions are disabled when the deck is archived, except Select all and Clear.
- The top bar is removed.

## Risks / Trade-offs

- The fixed footer may cover the browser's bottom UI area on iOS → use `env(safe-area-inset-bottom)` padding.
- Long Before lists on big decks → the sheet scrolls.
