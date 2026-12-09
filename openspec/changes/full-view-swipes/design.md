## Context

`FullView` in client/src/deck/CardInfo.tsx handles pointer gestures on the whole dialog. A press locks to "jog" once it moves more than `TAP_SLOP` (10 px) along the zone's axis (`vertical` = column layout → the y axis); jogging steps with `jogIndex`, a release flick starts momentum, and a still tap uses thirds of the screen (the top and bottom for columns). Card/Details is `mode`, saved with `saveFullViewMode`. CSS: `.dk-fullview` has `touch-action: pan-y` (the browser may pan vertically, which lets Details scroll); `.dk-fullview.vertical` uses `none`, except `.dk-fv-details.scrolls`. Arrow keys: → and ↓ step forward, ← and ↑ back.

## Goals / Non-Goals

**Goals:** one gesture set for every zone: sideways to move, up from Card to Details, down from Details to Card and from Card to close; long Details still scroll.

**Non-Goals:** pinch zoom; changing the buttons; gestures on the table itself.

## Decisions

- **One axis.** Drop `vertical` from the gesture code: jogging, momentum and taps always use x. The `.vertical` class and its CSS go.
- **Axis lock.** On the first move past `TAP_SLOP`, the press locks to `jog` (|dx| ≥ |dy|) or `swipe` (vertical). A locked press never changes axis.
- **Swipe decision** (pure helpers in handling.ts, unit tested): `verticalSwipe(dy, vy)` gives up when dy ≤ −60, or the release speed ≤ −0.5 px/ms with dy ≤ −20; down likewise with the signs flipped; otherwise nothing. `detailsScrolls(dir, el)` says whether long details still have room to scroll for a finger moving that way.
- **Details text that scrolls.** When a vertical press on the details locks, it scrolls them (full view sets `scrollTop` from the drag) if `detailsScrolls` says there is room that way; otherwise it is a swipe. So a swipe down returns to Card only from the top; a drag up on long details only scrolls. The mouse wheel still scrolls natively.
- **Touch action.** `.dk-fullview` and `.dk-fv-details` (a scroll container, which would otherwise allow panning itself) get `touch-action: none` (and `overscroll-behavior: contain`) so Safari never claims a vertical swipe (no pointercancel, no pull-down); the details scroll through the drag above instead of the browser.
- **Follow and spring.** While a down swipe is locked, the card (or details) container gets `translateY(dy)` with opacity `1 − dy/400` (no transform for up swipes). On release without closing, a 150 ms transition returns it. Closing runs `onClose` straight away (no exit animation needed).
- **Up and down are a stack.** Swipe up in Card sets Details (in Details it does nothing); swipe down in Details sets Card, and in Card closes. `setMode` keeps the choice remembered as with the buttons.
- **Keys.** ← / → step; ↑ and ↓ do what the swipes do; Escape closes.
- **Taps.** Left and right thirds step, the middle third selects, in Card mode, for every zone.

## Risks / Trade-offs

- Players used to vertical stepping in columns must relearn it → the change is consistent with every other zone and noted in the proposal.
- `touch-action: none` on the dialog means long details scroll by drag without native momentum → the text is short enough that a plain drag is fine.
- A diagonal drag locks to whichever axis was stronger at 10 px; a slightly sloppy sideways swipe still steps.
