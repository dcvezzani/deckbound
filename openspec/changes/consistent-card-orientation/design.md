## Context

`CardFace` (client/src/components/Card.tsx) turns a card by `card.rot` (eighths of a turn) unless `upright` is set; `turnFit` scales the turned card. Deckbound passes `upright` in three places: the `Loupe` (client/src/deck/DeckTable.tsx), full view's whole card and its details thumbnail (client/src/deck/CardInfo.tsx). Everywhere else in the Deckbound table (zones, hand, lens, pile fan, drag ghost) already turns cards. `fitInBox(rot, cardW, cardH, boxW, boxH)` (client/src/table/rotation.ts) gives the scale at which a turned card fits a box.

## Goals / Non-Goals

**Goals:** the loupe and full view match the card's turn on the table, without cropping.

**Non-Goals:** the old table screen's sheets and loupe (not shown by Deckbound); changing how rotation is stored or set.

## Decisions

- **Loupe.** Drop `upright`; pass `turnFit = fitInBox(rot, w, h, w, h)` where `w` is the loupe's card width (`loupeBox.width`, or the CSS default) and `h = w × 3.5 / 2.5`: the turned card fits the same box the upright card used, so the loupe's placement above or below the scrubbed cards is unchanged. A half turn has fit 1 (same size, upside down); a quarter turn is about 0.71 of the size.
- **Full view.** Drop `upright` on the whole card; its box is the space it has now (`w` × `w × 3.5 / 2.5`, where `w` is today's width), and `turnFit = fitInBox(rot, w, h, maxW, maxH)` with `maxW = innerWidth − 32` and `maxH = innerHeight − 176`, so a sideways card can use the screen's width. The thumbnail drops `upright` and uses `fitInBox` within its own box.
- **Helper.** A small pure function `turnedFit(rot, boxW, boxH, cardW)` beside `fitInBox` (or `fitInBox` used directly) so the sizes can be unit tested; the `upright` and `fitInBox` comments are updated.
- **Copy badge and marks** stay at the card's corners unturned, as they do in zones.

## Risks / Trade-offs

- A quarter-turned card in the loupe is smaller than an upright one; the alternative (growing the loupe's box) would move it over the cards being scrubbed.
