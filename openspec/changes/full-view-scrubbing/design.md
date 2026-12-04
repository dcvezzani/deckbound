# Design

## Context

`FullView` (`client/src/deck/CardInfo.tsx`) records the pointer-down point and, on pointer-up, steps one card when the finger moved more than 50 px sideways. Stepping goes through `stepIndex` (clamped, no wrapping). The board's own gestures ignore presses inside `.dk-fullview`, so full view handles its own pointers.

## Goals / Non-Goals

**Goals:** a jog while dragging, momentum after a fast release and tap zones, all built from one gesture state machine that stays testable as pure functions.

**Non-Goals:** a filmstrip or absolute scrub strip; vertical gestures; changing the ‹ › buttons or the arrow keys.

## Decisions

- **One gesture state machine.** On pointer down: if momentum is running, stop it and mark the press as consumed (no tap). On move: past 10 px sideways (and more sideways than vertical) the press becomes a jog. A jog keeps the start x and the start index; the index shown is `start + trunc(-dx / JOG_PX)`, clamped through `stepIndex`-style clamping, with `JOG_PX = 40`. Absolute from the start, not accumulated per move, so moving back undoes steps exactly. Each change of index vibrates.
- **Release velocity from recent samples.** Keep the last ~100 ms of pointer samples; velocity = dx / dt over that window. On lift:
  - if the jog never stepped and |dx| > 50 px: step one card (today's swipe), then apply momentum only when the speed is high;
  - if |v| >= FLICK (about 1 px/ms): start momentum;
  - otherwise stop where it is.
- **Momentum as decaying stepping.** A pure helper `momentumSteps(v)` returns the delays between steps: the first delay comes from the speed (fast = short), and each delay grows by a constant factor (about 1.25) until it passes a cutoff (about 350 ms). A timer chain steps through those delays, stopping at the ends. A hard flick yields about 10-15 steps; a just-over-threshold flick yields 2-3. Pure, so it is unit-tested without timers.
- **Tap zones from the pointer-up position.** A press that moved under 10 px and was not consumed is a tap. In Card mode only, x < width/3 steps back and x > 2*width/3 steps forward. Taps on buttons (mode toggle, close, ‹ ›) are excluded by checking the target. The 16 px edge strips are ignored as today.
- **Alternatives considered:** a filmstrip with absolute positioning (rejected by the player: drag anywhere is the expected gesture); CSS scroll-snap with native momentum (cannot clamp at the zone's ends with the card re-rendered in place, and behaves differently across browsers).

## Risks / Trade-offs

- [A tap meant to stop momentum steps one card] -> any press while momentum runs is consumed and never becomes a tap.
- [Momentum keeps going after the zone changes under it (a card is played away)] -> each step re-reads the zone; if the card left, full view closes as today and the timer chain is cancelled on unmount.
- [Vibration floods during a fast jog] -> vibrate at most once per step, and the browser already ignores calls where it is unsupported.

## Staying in step with the table

- **Full view drives the row's focus.** Each time full view's card changes, `focusCard(zone, h)` sets the row's resting focus (the same `focus { zone, h, x, y }` a lifted scrub sets) at the middle of that card's visible strip and re-applies the magnification. Full view opens on the card pressed, so entering from a resting row starts on the focus card; leaving finds the row resting where full view stopped. Columns, free zones and closed piles have no row and are left alone.
- **Rows isolate their stacking.** The fisheye sets `z-index` up to about 145 on cards, which used to escape the row and paint over full view (z-index 120) and other overlays once magnification stayed after the finger lifted. `isolation: isolate` on `.dk-row` and `.dk-col` keeps those z-indexes inside the row.
