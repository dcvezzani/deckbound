## Why

A player making a private card often wants its colour to match a card in their game (a property set, a house colour). Today they can only guess with the swatches or the system colour picker; the browser's eye dropper does not exist on iPhone.

## What Changes

- **Pick from a card:** the card maker gets a "Pick from a card" button beside the colour swatches. It opens a picker over the maker.
- **Choose a card:** the picker lists decks (the current table's decks first when the maker was opened at a table, then the player's own decks and the built-in decks); the player scrubs through a deck's cards with a swipe or the arrows, as in full view. Only cards with an image are shown.
- **Take a colour:** pressing on the card shows a magnifier with the exact spot and its colour; lifting the finger sets the colour block to that colour (turning the block on if it was off) and returns to the maker.

## Capabilities

### New Capabilities

(none)

### Modified Capabilities

- `private-cards`: the card maker can take the colour block's colour from a card image.

## Impact

- client/src/components/ColourFromCard.tsx (new): deck list, card scrubber, press-to-sample with a magnifier.
- client/src/components/PrivateCards.tsx: the button and wiring; the maker takes the table's decks when opened at a table.
- client/src/deck/CardInfo.tsx: passes the table's decks to the maker.
- Uses the existing deck APIs (`/api/decks`, `/api/decks/:id`) and the same-origin image URLs, so the image can be read pixel by pixel in a canvas.
- Tests: a unit test for the sampling maths; e2e: open the picker, choose a built-in deck card, press and lift, and the block takes that colour.
