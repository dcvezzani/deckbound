## 1. Shared

- [ ] 1.1 `Zone.h`, `Zone.lockH`; `zoneUpdate` `h` (nullable) and `lockH`; dropped when the layout leaves free; log lines
- [ ] 1.2 Setups: `SetupZone.h`, `lockH` recorded, planned and applied
- [ ] 1.3 Unit tests: resize, clear, lock/unlock logs and undo; layout change drops them; setup round trip

## 2. Client

- [ ] 2.1 `FreeBody`: unlocked height `max(fit, h, preview)`, locked `h`
- [ ] 2.2 Resize handle: drag with live height and fit floor, edge auto-scroll, one update on release; double-tap clears; slider role and arrow keys
- [ ] 2.3 Lock height switch in the zone sheet (free zones; editors only); locks at the shown height
- [ ] 2.4 Bottom edge for locked zones in `freeLayout` (inside, shift, alignToZone, block), gestures and the Align panel
- [ ] 2.5 Setup editor: Lock height checkbox; drop `h`/`lockH` when the layout leaves Free

## 3. Tests

- [ ] 3.1 e2e: drag the handle taller (and log); not shorter than the cards; double-tap back to fit; lock hides the handle and a low drop lands at the edge; unlock brings the handle back
- [ ] 3.2 Run lint, `npm test` and `npx playwright test --trace off`
