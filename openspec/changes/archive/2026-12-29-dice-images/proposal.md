## Why

Some game dice carry artwork that no built-in icon matches. Players already keep images for their cards and want to put them on dice.

## What Changes

- A side of a die design can show an **image**: chosen from the player's image library or uploaded, then cropped to a square. Like an icon, it has a name and an optional number.
- Everyone who can see the die (at the table, or through a setup) can see its images.
- An image used on one of the player's dice can't be deleted from their library, as with images used in decks.
- Images stay stored while any design, table, setup or saved zone uses them.

Builds on `custom-dice`, which must be applied first.

Left out: tinting images with the glyph color, and animated images.

## Capabilities

### New Capabilities
<!-- none; `dice-designs` is added by custom-dice -->

### Modified Capabilities
- `dice-designs`: sides can show images.
- `image-library`: images used on the player's dice are protected.

## Impact

- `shared`: an image kind of side.
- `server`: square rendering, image access and cleanup that know about dice, and usage in the image library.
- `client`: an image choice and square crop in the side editor; image sides in the die drawing.
