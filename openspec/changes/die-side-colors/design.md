## Context

- A design has `color`, `glyph` and `faces`. `Face` is a number, text, icon or image. A zone's die entry has the same colors and a copy of the faces.
- `tidyFaces` drops a side that is just its own number, so designs stay small.
- `DieShape` gets the die's colors and the face it reads. `glyphOn` picks a readable glyph color when none is chosen.

## Goals / Non-Goals

**Goals:** a different look for some sides, without setting colors on all of them.

**Non-Goals:** coloring several sides at once, separate outline colors, tinting images, side colors for plain dice in a zone (without a design).

## Decisions

### Optional colors on the face
Every kind of `Face` gains optional `color` and `glyph`. Missing means the die's, so following the die needs no copying. `tidyFaces` keeps a plain number that has a color.

*Alternative:* a separate map of colors by side. Rejected: two maps to keep in step when the number of sides changes, and the face already travels to zones, setups and saved zones.

### One place to work out the colors
A shared helper gives the colors of a side from the die and the face. `DieShape` uses it, so the zone, the pickers, My dice and the editors agree. A die with no face to show uses the die's colors.

### The side editor
Under what the side shows are two color choices, each labelled "Same as die" until changed, then with a Reset button. Changing the kind of side keeps its colors. "Back to 3" clears the colors as well, since it makes the side plain again.

A side with only colors counts as changed: it is marked in the grid, and lowering the number of sides asks before dropping it.

### Readability
The contrast check runs on each side that has a color of its own. The side editor warns while editing, and the die editor lists the sides that are hard to read, since changing the die's color can cause it.

## Risks / Trade-offs

- [Two dice of the same design could look like different dice when they show different sides] → that is what the player asked for by coloring them; shape and name stay the same.
- [A page still open on the old version ignores side colors, and saving a design there drops them] → the update notice asks to reload; nothing else is lost.
- [Dice at tables don't change] → as with every design change, stated in My dice.

## As built

- `sideColors` in `shared/src/dice.ts` works out a side's colors; `DieShape` uses it.
- An image side gets no readability warning, because its image doesn't use the glyph color.
- When sides are dropped, a side that only had colors is listed as "the colors of side 6".
