## 1. Shared

- [x] 1.1 `Zone.snap` in `table.ts`; `zoneAdd`/`zoneEdit` field (nullable); setup schema and copy in `setups.ts`
- [x] 1.2 `move.positions` (per-card fractions, clamped); old cascade kept when only `pos` is sent
- [x] 1.3 `arrangeCards { cards, positions }`: one free zone, rearrange permission, sets `pos`, logs "aligned N cards in Zone" / "spaced"; unit tests

## 2. Client logic

- [x] 2.1 `freeLayout.ts`: `landing`, `snap` (edges, centers, touching, 8px, guides; grid at half card), `align` (8 options); unit tests
- [x] 2.2 `snapPrefs.ts` (cards on, grid off by default) with tests; effective snap = zone setting or device switches
- [x] 2.3 `gestures.ts`: hovering a free zone computes `freeDrop` from the ghost rect; drop sends `positions` from it; cleared on cancel

## 3. Client UI

- [x] 3.1 Dashed outlines, guide lines and grid dots in the free zone while carrying
- [x] 3.2 Align bar action (2+ selected, one free zone) and panel: 8 buttons, Snap to cards / Snap to grid switches
- [x] 3.3 Snap setting in the zone add/edit sheet and setup editor (free zones only); device switches in Settings beside Drop spot
- [x] 3.4 CSS

## 4. Tests

- [x] 4.1 e2e: carry a card near a free zone's right edge: the outline sits inside and the card lands there
- [x] 4.2 e2e: snapping to a card (lands level with it); Cards and grid lands on a grid point
- [x] 4.3 e2e: select three cards in a free zone, Align → Top: equal tops, log line; Space across evens the middle; no Align across zones
- [x] 4.4 e2e: Snap setting saved with a setup and applied
- [x] 4.5 Run lint, `npm test` and `npx playwright test --trace off`
