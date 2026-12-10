## Why

While dragging a card, the header shows four "Area map" targets: one at each end of the top line and one at each end of the area tabs. They cover the back button, settings, the first tab (Main) and Edit, and say the same thing four times. The area tabs right under them are a more direct way to reach another area, and the Map tab already names the map.

## What Changes

- **The tabs become the targets while dragging.** Holding a dragged card over an area tab (after the usual half-second hold) switches to that area, where the drag continues and the player drops on the zone they want. Holding over the Map tab opens the area map, as the corners did. The hovered tab lights up gold. Holding over the area already shown does nothing.
- **No more Area map corners** while the tabs are shown. The rest of the header (the top line and the tab row outside the tabs) still scrolls the board up; the player chips stay drop targets.
- **Header folded away:** with the players and areas folded, one "Area map" corner shows at the right end of the header line instead of the tabs.
- After the drop the player stays in the area they switched to, as after dropping through the map today.

## Capabilities

### New Capabilities

### Modified Capabilities
- `card-handling`: reaching other areas while dragging goes through the tabs; drag edges cover the header without the four corners.

## Impact

- client/src/deck/DeckTable.tsx: `DragAids` draws no corners while the tabs show (one right corner when folded); the area tabs carry `data-t="area:<id>"` and the Map tab `data-t="corner"` while dragging, with a hot style; the tab row outside the tabs stays the scroll-up edge.
- client/src/deck/gestures.ts: `openTarget('area:…')` already switches areas (from the map); it now also serves the tabs, and does nothing for the current area.
- client/src/deck/deck.css: the hovered tab style while dragging.
- e2e: the drags that used the corners (area table, folded header) use the tabs and the folded corner.
