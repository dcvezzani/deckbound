## Context

`FullView` in client/src/deck/CardInfo.tsx handles pointer gestures on the whole dialog. A press locks to "jog" once it moves more than `TAP_SLOP` (10 px) along the zone's axis (`vertical` = column layout → the y axis); jogging steps with `jogIndex`, a release flick starts momentum, and a still tap uses thirds of the screen (the top and bottom for columns). Card/Details is `mode`, saved with `saveFullViewMode`. CSS: `.dk-fullview` has `touch-action: pan-y` (the browser may pan vertically, which lets Details scroll); `.dk-fullview.vertical` uses `none`, except `.dk-fv-details.scrolls`. Arrow keys: → and ↓ step forward, ← and ↑ back.

## Goals / Non-Goals

**Goals:** one gesture set for every zone: sideways to move, up for Card ⇄ Details, down to close; long Details still scroll.

**Non-Goals:** pinch zoom; changing the buttons; gestures on the table itself.

## Decisions

- **One axis.** Drop `vertical` from the gesture code: jogging, momentum and taps always use x. The `.vertical` class and its CSS go.
- **Axis lock.** On the first move past `TAP_SLOP`, the press locks to `jog` (|dx| ≥ |dy|) or `swipe` (vertical). A locked press never changes axis.
- **Swipe decision** (a pure helper `verticalSwipe(dy, vy, scroll)` in handling.ts, unit tested): up when dy ≤ −60 or the release speed ≤ −0.5 px/ms with dy ≤ −20; down likewise with the signs flipped; otherwise none. `scroll` is `{ top: boolean; bottom: boolean } | null` for scrollable Details under the finger: down needs `top`, up needs `bottom`.
- **Details text that scrolls.** A press that starts on `.dk-fv-details.scrolls` records its `scrollTop` at the start; if the text is not at the needed edge when the press began, the press is left to the browser (native scrolling, `touch-action: pan-y` on that element only) and does nothing in full view. At the edge, our handler takes it.
- **Touch action.** `.dk-fullview` gets `touch-action: none` so Safari never claims a vertical swipe (no pointercancel, no pull-down); `.dk-fv-details.scrolls` keeps `pan-y`.
- **Follow and spring.** While a down swipe is locked, the card (or details) container gets `translateY(dy)` with opacity `1 − dy/400` (no transform for up swipes). On release without closing, a 150 ms transition returns it. Closing runs `onClose` straight away (no exit animation needed).
- **Swipe up** toggles `mode` with `setMode`, so the choice is remembered as with the buttons.
- **Keys.** ← / → step; ↑ toggles the mode; ↓ and Escape close.
- **Taps.** Left and right thirds step, the middle third selects, in Card mode, for every zone.

## Risks / Trade-offs

- Players used to vertical stepping in columns must relearn it → the change is consistent with every other zone and noted in the proposal.
- `touch-action: none` on the dialog means no native vertical scroll except on `.scrolls` details → the only scrolling content is the details text.
- A diagonal drag locks to whichever axis was stronger at 10 px; a slightly sloppy sideways swipe still steps.
