## Why

Dice zones hold only plain d4 to d20. Many games use dice with symbols, colors or other side counts, and players want to design such a die once and reuse it at any table.

## What Changes

- **Any number of sides.** A die, plain or designed, has 2 or more sides (safety limit 1,000). Side counts with a known shape (2, 4, 6, 8, 10, 12, 20) are drawn as that shape; all others share a neutral shape labelled with their name.
- **My dice.** A private page where a player creates, edits, copies, renames and deletes die designs: a name, a number of sides, a die color, a glyph color and what is on each side.
- **Sides.** A side shows a number, a short text or emoji, or a built-in icon. Text and icon sides have a name and an optional number. New designs start numbered from 1.
- **Colors on plain dice**, so a zone can hold two red d6 and two blue d6.
- **Results.** The last roll and the log name what came up. A total is shown when more than one die is rolled and at least one rolled side has a number; sides without one add nothing.
- Tables, setups and saved zones keep their own copy of a design.

Left out: images on sides (the `dice-images` change), editing a design's copy inside a zone (remove it and add it again), saving a die from a table to My dice, sharing designs directly, and weighted dice.

## Capabilities

### New Capabilities
- `dice-designs`: designing dice, My dice, side glyphs, colors and drawing.

### Modified Capabilities
- `dice`: dice zones hold dice with any number of sides, with colors, and designed dice; results name symbolic sides.

## Impact

- `shared`: the dice a zone holds change from counts per kind to a list; stored tables, setups and saved zones with counts are read as the new form. Side, design and roll text helpers.
- `server`: a `saved_dice` table (new migration) with list, save, rename and delete routes.
- `client`: a My dice page and editor, an icon set shipped with the app, new dice fields in the zone forms and setup editor, and new die drawing.
