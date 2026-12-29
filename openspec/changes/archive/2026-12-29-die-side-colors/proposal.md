## Why

A die has one color and one glyph color for all its sides. Many game dice mark a special side with a different color, such as a red skull on a die with black numbers, and that can't be made now.

## What Changes

- Each side of a design may have its own die color, its own glyph color, or both. A color that isn't set follows the die, also when the die's colors change later.
- This works for every kind of side, plain numbers included.
- The side editor shows both colors with "Same as die", and can put each one back.
- The warning for colors that are hard to read also covers a side's own colors.
- Everywhere a die shows a side, it uses that side's colors. A die that has not been rolled uses the die's colors.

Dice already in zones are copies and keep their colors.

## Capabilities

### New Capabilities

### Modified Capabilities
- `dice-designs`: optional colors on each side.

## Impact

- `shared/src/dice.ts`: optional `color` and `glyph` on every kind of `Face`; plain numbers with a color are kept.
- Client: `DieShape` in `client/src/deck/DieFace.tsx`, and the side editor in `client/src/pages/Dice.tsx`.
- No new tables or migrations; dice without side colors stay as they are.
