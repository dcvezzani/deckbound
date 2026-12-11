## Context

The card maker (`PrivateCardMaker`) is used from Decks and from full view at a table. Card images are served from this site (`/api/images/<id>.webp?k=<key>`), so a canvas that draws one is not tainted and `getImageData` works. Table decks are in the table view (`view.decks`); library decks come from `GET /api/decks` (own and built-in) and each deck's cards from `GET /api/decks/:id`.

## Goals / Non-Goals

**Goals:** take an exact colour from any card image the player can see, on any device.

**Non-Goals:** sampling colours for the text (black or white only), sampling from generated text faces, or the browser's EyeDropper API.

## Decisions

- **Sources.** A deck list at the top: the table's decks (when the maker was given them) under "At this table", then "My decks" and "Built-in". Choosing a deck loads its definitions (table decks are already in the view). Cards without `frontImageId` are left out; a deck with none shows "No card images in this deck".
- **Scrubbing.** One card at a time, large, with ‹ › buttons and a slider to scrub through the deck; a count "3 of 40". No swipe: a press on the card samples its colour, so a sideways drag there would fight the magnifier.
- **Sampling.** The full-size image is drawn once into an offscreen canvas at its natural size. A press maps the pointer to image pixels (accounting for `object-fit`) and reads a 3×3 average. While pressed, a round magnifier (about 96 px, 6× zoom, drawn from the same canvas) sits above the finger with a crosshair and a swatch of the colour; moving updates it; lifting takes the colour. A tap without moving takes the colour too.
- **Result.** The colour becomes `block.color` (hex); if the block was off it turns on at half height. The picker closes back to the maker; the new colour shows in the preview and as a selected custom swatch.
- **Errors.** If an image cannot be read (decode error), the card shows "Can't read this image" and pressing does nothing.

## Risks / Trade-offs

- Large images use memory in a canvas → draw at most 1200 px on the long side.
- A precise pick on a small phone → the magnifier and 3×3 averaging make it forgiving.
