## Why

Full view is where a player looks closely at a card, but the only thing it lets them do is select it; flipping, rotating, pointing at it or showing it means closing full view and finding the action elsewhere. Putting the card's actions on the Select button, as a dial that opens with a slide, keeps the simple tap and makes the rest discoverable.

## What Changes

- **Select stays the default:** a tap on Select still toggles the selection.
- **Press and slide opens a ring of actions** around a point a little above the Select button (over the bottom of the card), so the whole circle fits on screen: Select, Flip, Rotate, Point, Show (one's own hidden card, to everyone), Peek (a face-down card) and, once private cards exist, Edit card. Only the actions that apply to the card shown appear.
- **A dial:** the direction the finger moves from where the ring opened focuses an action; the focused button grows most and its neighbours less (gradient telescoping), with a small vibration on each change. Focus starts on Select, and the centre shows the focused action's name.
- **Release keeps it open:** tapping an action does it and closes the ring; tapping the centre does the focused action; tapping outside closes it.
- **Looks like a custom control:** a thin dotted ring around the Select button.
- **Reduced motion:** no growing or easing; the focused action gets a gold outline. A mouse drag works like a finger.

## Capabilities

### New Capabilities

### Modified Capabilities
- `card-info`: full view's Select button opens a ring of the card's actions.

## Impact

- client/src/deck/CardInfo.tsx: the Select button's press and slide; a `CardDial` component (ring layout, angle-to-action, telescoping sizes, centre label); actions sent with the table store (`flip`, `rotate`, `show`, `peek`) and point-out's `sendPoint`.
- client/src/deck/dial.ts (new, pure): which actions apply to a card, angle to index, size by distance from focus.
- client/src/deck/deck.css: the dotted ring on Select, the ring, its buttons and centre.
- Tests: unit tests for the pure parts; e2e for tap still selecting, slide to Flip and tap the centre, tap an action, tap outside, actions that do not apply are absent.
