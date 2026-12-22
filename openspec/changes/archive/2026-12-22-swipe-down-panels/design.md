## Context

`Drawer` in DeckTable renders `.dk-drawer` (a header row with the title and ✕, then `.dk-drawer-body`, which scrolls). Panels have no gesture handling; the board's own swipes are handled in `gestures.ts` and do not reach the drawer.

## Decisions

- **Where a drag starts.** On the header (title row and handle): always a panel drag. On the body: a panel drag only when `.dk-drawer-body` (or the scrolling element under the finger, such as the chat list) has `scrollTop <= 0` at the start and the finger moves down first; a move up, or sideways more than down, leaves it to scrolling. Text fields, buttons and selects never start a drag.
- **Following the finger.** `transform: translateY(dy)` (never above 0) while dragging, `touch-action: pan-y` kept on the body so scrolling still works; once a panel drag starts, the gesture is captured and the default prevented.
- **Closing.** Pure `shouldClose(dy, height, velocity)`: `dy > height / 3` or a flick (`velocity > 0.6 px/ms` and `dy > 30`). Close calls the existing `onClose`; otherwise it animates back to 0.
- **Reduced motion.** No transform during the drag; the release decides.

## Risks / Trade-offs

- **A long scroll up that reaches the top keeps going** → it only closes if a new downward drag starts at the top (the scroll position is checked when the drag starts), so a single fling that reaches the top does not close the panel.
