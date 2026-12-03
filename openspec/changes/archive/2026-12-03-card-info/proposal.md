# Proposal

## Why

At the table a card is only as big as its zone allows, and the custom properties a deck's author gave it (description, typed properties such as cost or type, and ability entries, all entered in the deck editor) cannot be seen at all. Players need to read a card in full without leaving the table, as they could in thirsty_bottle.

## What Changes

- New card info view: the card drawn large (tap it to fill the screen), its name, "Copy N of M", its description, every property the author gave it, its abilities, and where it is on the table.
- Card info opens by double-tapping a card, by right-clicking it with a mouse, with Info in the selection toolbar when exactly one card is selected, and with Top card info in a pile's actions.
- A card whose face the player cannot see shows only its back and non-identifying facts (zone and position, or whose hand it is in).
- The deck reference stays available from the Info panel (Decks & card reference), listing every card definition of the loaded decks with the same details, without locations.
- No change to the deck editor: cards already carry a description, typed properties (with a per-deck property template) and abilities.

## Capabilities

### New Capabilities

- `card-info`: viewing a card's full details and artwork at the table, what hidden cards reveal, how it opens, and the deck reference.

### Modified Capabilities

- `table-play`: "Pile actions" gains Top card info; "Selected-card actions" gains Info for a single selected card.

## Impact

- `client/src/deck/DeckTable.tsx`: card info sheet (reusing `MetaList` from `client/src/pages/DeckEditor.tsx` and the copy/location logic of the old `CardInfoSheet` in `client/src/table/Sheets.tsx`), a full-screen card view, Info in the selection toolbar, Top card info in the pile sheet.
- `client/src/deck/gestures.ts`: double tap and right-click open card info.
- `client/src/deck/store.ts`: a `cardInfo` sheet kind.
- No server or protocol change: card definitions are already sent with each loaded deck, and the server already hides identities of cards a player cannot see.
- Tests: client unit test for the info content of visible and hidden cards; e2e scenarios for opening info by double tap and from the toolbar, and for a hidden card revealing nothing.
