## 1. Shared

- [x] 1.1 `pos.y` may exceed 1 (move and arrangeCards schemas, max 50); reducer keeps it
- [x] 1.2 `arrangeCards` verb `moved`; merge the last log entry for back-to-back moves (same actor, zone, within 10s)
- [x] 1.3 Engine: keep the first undo snapshot across back-to-back moves (same actor and zone)
- [x] 1.4 `layerCards { cards, to: front | top | bottom | back }`: one free zone, one run at the right level, log; UNDOABLE, turn confinement, RENAME_TOLD
- [x] 1.5 Unit tests for 1.1-1.4

## 2. Client logic

- [x] 2.1 `freeLayout.ts`: y in units of 190px; `zoneHeight`; `inside` without a bottom limit; `alignToZone`; `nudge`; arrangement-preserving landing; unit tests
- [x] 2.2 `gestures.ts`: arrangement-preserving preview when carried cards come from one free zone; spots below the bottom

## 3. Client UI

- [x] 3.1 Free zone height from its cards (and the preview while carrying)
- [x] 3.2 Align panel: Align to toggle, Space/Each-other availability, arrow pad with hold-to-repeat, Bring to front / Level with top / Level with bottom / Send to back; Align for one selected card
- [x] 3.3 CSS: no lift in free zones; panel layout and scrolling

## 4. Tests

- [x] 4.1 e2e: Align to Zone → Center keeps spacing and centres the block
- [x] 4.2 e2e: three right-arrow taps move 3px, one log line, one Undo restores
- [x] 4.3 e2e: Bring to front draws the card on top; Level with top/bottom gather the selection at its highest/lowest level
- [x] 4.4 e2e: a selected free-zone card is not lifted
- [x] 4.5 e2e: dragging a selected row keeps its shape; dropping below the bottom grows the zone
- [x] 4.6 Run lint, `npm test` and `npx playwright test --trace off`
