## Why

A new player's private deck starts empty, so nothing shows what a private card can look like until they open the card maker and experiment. A ready-made card that uses the maker's features makes the idea clear at a glance, and gives them something to edit or clone.

## What Changes

- **A starter card:** when a player's private deck is first created (the first time they open My private cards, or their private cards are first pulled in at a table), it gets one card that shows off the card maker: two lines of text ("Make it" / "yours"), a half-size colour block in a colour other than the default, and white text. It is an ordinary private card: it can be edited, cloned or deleted.
- **Everyone new gets it,** guests on a shared phone included. Players whose private deck already exists are not changed.
- **A side effect:** a new player always has a card, so "+ Private cards" pulls it in at once rather than opening the card maker; the maker still opens for a player who has deleted all their cards.

## Capabilities

### New Capabilities

(none)

### Modified Capabilities

- `private-cards`: a new private deck starts with a starter card instead of empty.

## Impact

- shared/src/cards.ts: `STARTER_PRIVATE_CARD` (a CustomFace) and its name.
- server/src/decks.ts: `privateFor` creates the deck with the starter card (a fresh card id).
- e2e and server tests that expect a new private deck to be empty or "+ Private cards" to open the maker for a new player: they delete the starter card first, or expect it.
- Tests: server unit test (new deck holds the starter card; an existing deck is untouched); e2e first visit to Decks shows the starter card.
