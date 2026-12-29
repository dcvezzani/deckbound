## 1. Shared

- [ ] 1.1 Optional `color` and `glyph` on every kind of face; `tidyFaces` keeps plain numbers with a color; helper for a side's colors; unit tests
- [ ] 1.2 Server test: side colors are kept in designs, zones, setups and saved zones

## 2. Client

- [ ] 2.1 `DieShape` draws a side in its own colors; the die's colors before a roll
- [ ] 2.2 Side editor: both colors, "Same as die" and Reset; kept when the kind of side changes
- [ ] 2.3 Warnings: in the side editor, and in the die editor naming the sides
- [ ] 2.4 Sides with only colors are marked as changed and asked about when sides are dropped

## 3. Tests

- [ ] 3.1 e2e (phone, two players): a red skull and a gold plain 6, following the die, reset, and the other player sees the colors after a roll
- [ ] 3.2 Lint, typechecks and the touched tests (CI runs the full suite)
