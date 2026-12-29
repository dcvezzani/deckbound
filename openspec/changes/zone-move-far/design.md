## Context

- `EditControls` (on each zone) sends `zoneMove` with an index. `ZoneSelBar` sends `zonesMove` with a step. Both are in `client/src/deck/DeckTable.tsx`.
- `zonesMove` also accepts `{ index }`, a place among the zones that are not selected. `ZonesMoveSheet` uses it for To the start and To the end.
- The selection bar is full on a phone; when it doesn't fit, it already folds its actions into More….

## Goals / Non-Goals

**Goals:** first, last and halfway in two gestures, without taking more room.

**Non-Goals:** dragging zones, typing a position, the same moves for area tabs or cards.

## Decisions

### Hold the arrow
Holding for `HOLD_MS`, as on Roll and other buttons, opens the menu next to the arrow. The click that ends a hold does nothing. A right-click opens it too, and so does Shift+F10 or the context menu key, for keyboards.

*Alternative:* four more buttons. Rejected: the bar has no room, so it would need a second row all the time.

### Halfway is worked out by the client
With `rest` the zones not being moved and `b` the number of them before the first moved zone (before the last one for later), halfway to first is index `floor(b / 2)` and halfway to last is `ceil((b + rest.length) / 2)`. Selected zones that are not together are gathered by the move, as they are today. Every move is an existing `zonesMove` with an index, so tables, the log and Undo need no change, and older clients are unaffected.

The menu's buttons are disabled while a move is on its way, so a quick second tap can't use an old position.

### The menu
It stays open after a halfway move and closes after First or Last, when no further move is possible, on a tap outside and on Escape. It is attached to the page, not to the zone, because a zone's own arrows move away with it.

### Finding it
Move to… lists To the start, Halfway to the start, Halfway to the end and To the end. The arrows' titles mention holding.

## Risks / Trade-offs

- [Holding is not visible] → Move to… has the same moves, and the titles name it.
- [A hold on a phone can select text or open the browser's menu] → the arrows prevent both, as Roll does.
- [In an area shown by player, the next place in the area's order may look the same on screen] → as with the arrows today; the moves follow the area's order.

## As built

- `client/src/deck/ZoneArrows.tsx` holds the arrow button, the menu and the scrolling. `halfwayIndex` is in `shared/src/visibility.ts`.
- A zone's own arrows now send `zonesMove` with that one zone, like the bar; the log text is the same.
- After a move, only the editor's page is scrolled by the app. The browser's scroll anchoring still keeps what another player is looking at in place, which means that a player looking at the moved zone itself can be carried along with it.
