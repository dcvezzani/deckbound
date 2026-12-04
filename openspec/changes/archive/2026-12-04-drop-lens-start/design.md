# Design

## Context

`openTarget` opens the lens with `lensAt` set to the finger and resets the module-level `lensIdx` to 0, then `lensMove(x)` immediately recomputes the index from the finger's position in the row. `floatingBox(at)` centres the lens on the finger, and `lensMove` centres the cards inside the row, so the finger lands in the middle of the cards and the marker starts there. Nothing is remembered between drags; the "remembered" spot was the finger's position in a centred row.

## Goals / Non-Goals

**Goals:** the marker starts at the default spot; releasing at once matches a drop without a lens.

**Non-Goals:** changing the lens's look, its growth near the finger, or drops without a lens.

## Decisions

- **The default spot is always the right end.** The lens shows a pile bottom to top and other zones in order, so for every layout the default spot is insertion index `n` (after the last card shown): the top of a pile (`displayToPileIndex(n, n) = 0`) and the end of a spread, column or hand. One rule, no per-layout branch.
- **Place the row so its right end is under the finger.** The lens box opens with the end of its card row at the finger's x (the box's left = finger x minus the row's right end, kept on screen like `floatingBox`), instead of centring on the finger.
- **The marker holds until the finger moves.** On opening, `lensIdx = n` and the lens remembers the opening x. `lensMove` leaves the index at `n` until the finger has moved more than about 8 px from that x; after that it follows the finger as today. This covers the case where clamping at the screen edge leaves the finger left of the row's end, without moving the row away from the finger.
- **Alternative considered:** keep the centred lens and only start the index at `n` (rejected: the first small movement would jump the marker from the end to the middle, under the finger).

## Risks / Trade-offs

- [Near the left edge, a long row's right end cannot reach a finger at the far left] -> the marker starts at `n` anyway (the hold rule) and the row is fully on screen, so sliding right is never needed to reach the default.
- [Spreads and hands are often dropped mid-row on purpose] -> the marker follows the finger as soon as it moves; only an immediate release uses the end.
