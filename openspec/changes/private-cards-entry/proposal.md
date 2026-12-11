## Why

Pulling private cards onto a table is two taps deep (Info, then Decks & card reference), so players who made cards in Decks cannot find how to use them during a game.

## What Changes

- **An entry in the Areas row:** "+ Private cards" sits after the area tabs (before Map and Edit) while the player is seated and their private cards are not on this table.
- **One tap pulls them in:** the cards arrive as today (the "Private cards" area and the player's pile), the view switches to that area, and the entry goes away.
- **No cards yet:** when the player has no private cards, the entry opens the card maker at the table; saving the first card pulls the deck in.
- The button in Decks & card reference stays.

## Capabilities

### New Capabilities

(none)

### Modified Capabilities

- `private-cards`: a one-tap entry in the Areas row to pull private cards in, which offers the card maker when there are none yet.

## Impact

- client/src/deck/DeckTable.tsx: the "+ Private cards" entry in the Areas row (also when the tabs fold into the Map on a phone: listed in the map dialog).
- client/src/components/PrivateCards.tsx: a shared `pullPrivate(tableId)` helper; the maker opened at the table.
- No server change: `table.pullPrivate` and `GET /api/private-deck` exist.
- Tests: e2e for the entry pulling cards in and switching areas, and for making a first card from the entry.
