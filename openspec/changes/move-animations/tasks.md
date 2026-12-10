## 1. Animations

- [ ] 1.1 `data-seat` on player chips and `data-area` on area tabs (DeckTable.tsx)
- [ ] 1.2 Capture card, zone, chip and tab rects before each view change (anims.ts)
- [ ] 1.3 Play `move` and `deal` events: FLIP when both ends are on screen, a clone to or from a stand-in otherwise, stagger, skip unmoved items
- [ ] 1.4 Name tag in the mover's color and a glow on the destination zone for other players' events; nothing for one's own
- [ ] 1.5 Reduced motion: glow and name only
- [ ] 1.6 CSS for the flight layer, name tag and glow (deck.css)

## 2. Tests

- [ ] 2.1 Unit tests for the pure parts (stand-in choice, stagger timing)
- [ ] 2.2 e2e: Sam moves Discard → Table and Dave sees a flight with "Sam" and the glow; Sam plays from his hand and the flight starts at Sam's chip; a move into another area flies to its tab; reduced motion shows no flight; Dave's own drag does not fly again
- [ ] 2.3 Run `npm test` and `npx playwright test --trace off`
