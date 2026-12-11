## 1. Implementation

- [x] 1.1 `ColourFromCard`: deck list (table decks, my decks, built-in), loading a deck's cards, image cards only
- [x] 1.2 Scrubber: one large card, ‹ › and a slider (no swipe: pressing the card samples it), "n of N"
- [x] 1.3 Sampling: offscreen canvas (≤ 1200 px), pointer to pixel with object-fit, 3×3 average; magnifier with crosshair and swatch; lift or tap takes the colour; unit test for the pointer-to-pixel maths
- [x] 1.4 Maker: "Pick from a card" button; the result sets the block colour (block on if off); full view passes the table's decks

## 2. Tests

- [x] 2.1 e2e: open the picker in Decks, choose a deck with images, press and lift on a card, and the block takes that colour
- [ ] 2.2 Run `npm test` and `npx playwright test --trace off`
