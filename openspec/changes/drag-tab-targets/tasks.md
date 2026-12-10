## 1. Implementation

- [ ] 1.1 While dragging: area tabs `data-t="area:<id>"`, the Map tab `data-t="corner"`, the nav `data-t="edge:up"`; `.hot` on the hovered tab (DeckTable.tsx, deck.css)
- [ ] 1.2 `DragAids`: no overlays over the tab row; the top line keeps its scroll strip; one right corner only when the tabs are hidden
- [ ] 1.3 `openTarget`: holding over the current area's tab does nothing (gestures.ts)

## 2. Tests

- [ ] 2.1 e2e: hold over the Characters tab and drop on Heroes; hold over the Map tab and go through the map; no `.dk-corner` with the header shown; the folded header's right corner opens the map; update the drags that used the corners
- [ ] 2.2 Run `npm test` and `npx playwright test --trace off`
