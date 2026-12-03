# Tasks

## 1. Slot forms in the table model

- [x] 1.1 Add `parseSlot` and the `:*` / `:<seatId>` slot forms; accept `copies` on `zoneAdd` and `slotAdd`; verify reducer tests in `shared/test/areas.test.ts` add viewed, every-copy and one-seat slots
- [x] 1.2 Update `areasOf`, edit-lock checks, `pruneAreaRefs`, zone removal, `zoneMove` in an area and `slotRemove` for the forms; verify reducer tests that a one-seat slot is pruned when that seat goes away and that removing the zone removes every form

## 2. Showing the copies

- [x] 2.1 Resolve slots on the client into single zones and every-copy blocks; render blocks with one row per seat (color strip and name) and pinned copies with strip and "<name>'s <zone>" title; verify in the browser at phone width
- [x] 2.2 Offer the copies choice (viewed player's, every player's, one player's) in the Add zone sheet (for one per player) and the Show-a-zone sheet; verify an e2e scenario where an area shows every player's Bank and a card dropped on Sally's row lands in Sally's Bank

## 3. Add zone sheet stays open

- [x] 3.1 Keep the Add zone sheet open with its entries after adding, show an inline confirmation, and close on Done; verify an e2e scenario adds P1 and P2 without reopening the sheet

## 4. Integration

- [x] 4.1 Run `npm run lint`, `npm test` and `npm run test:e2e` and verify all pass

## Workflow follow-up

- Areas in setups must save and apply these slot forms.
- Archive the change after it is deployed and checked.
