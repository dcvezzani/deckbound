# Tasks

## 1. Pure helpers

- [x] 1.1 Add `jogIndex(startIndex, dx, n)` (40 px per card, clamped) and `momentumSteps(velocity)` (growing delays until a cutoff) to `client/src/deck/handling.ts`; verify with unit tests in `handling.test.ts` (backward drag undoes steps, clamping at both ends, hard flick gives 10-15 steps, a slow release gives none)

## 2. Full view gestures

- [x] 2.1 Replace FullView's pointer-up swipe with the gesture state machine: jog while dragging, release velocity from the last ~100 ms, a one-card step for a quick swipe that never jogged; verify with the e2e drag check in 3.1
- [x] 2.2 Add momentum after a fast release, stopped at the ends, on unmount and by any press (which then is not a tap); verify with the e2e flick check in 3.1
- [x] 2.3 Add tap zones in Card mode (left third back, right third forward, middle nothing; buttons and the 16 px edges excluded; none in Details mode); verify with the e2e tap check in 3.1

## 3. Verification

- [x] 3.1 Extend the full-view e2e scenario in `e2e/deckbound-table.spec.ts`: a slow drag of about 160 px moves four cards before release and none after; a fast flick moves several cards after release; tapping the right and left thirds steps forward and back; tapping in Details mode does not step; run `npx playwright test --trace off` and `npm test`

## 4. Staying in step with the table

- [x] 4.1 Rest the table row on the card full view shows (`focusCard` in `client/src/deck/gestures.ts`, called whenever full view's card changes); verify in the full-view jog e2e scenario that the hand's focus card matches full view, also after closing it
- [x] 4.2 Keep magnified table cards from showing through overlays (`isolation: isolate` on rows and columns in `client/src/deck/deck.css`); verify in the same e2e scenario that full view covers every magnified hand card (fails without the fix)
