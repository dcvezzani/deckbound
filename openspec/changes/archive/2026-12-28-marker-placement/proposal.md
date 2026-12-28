## Why

The player marker (the initials badge that says who placed a card) is always drawn in the card's top-left corner. Many card designs keep their own information there; on the Loot deck it covers the gold coin icons. Players need to move the marker to a spot that suits each deck's design.

## What Changes

- Full view's ring offers **Place marker** to seated players on a card whose deck they can see.
- Placing shows a sample marker on the card: drag it, or tap a spot to move it there; then Save, Cancel or Reset to corner. The marker always stays inside the card.
- Saving sets the marker spot for every card of that deck, for everyone at the table, at every card size. The log notes it ("Dave moved the Loot markers"). Other decks keep their own spot (top-left by default).
- When markers show is unchanged (5 seconds after another player's move, or always with Show markers).

## Capabilities

### New Capabilities

### Modified Capabilities
- `table-play`: players place a deck's markers for the whole table.

## Impact

- `shared`: `TableDeck.markerSpot?: {x, y}` (fractions of the card), `TableDeckView.markerSpot`, a `markerSpot` action in `ActionSchema` and the reducer (logged, undoable like other table actions).
- Client: `CardFace` positions `.mover-badge` from the deck's spot; full view's ring gets `marker`; a placing overlay in `CardInfo.tsx`.
- Tests: reducer tests, a unit test for clamping the spot, e2e on a phone with two players.
