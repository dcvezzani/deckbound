# Tasks

## 1. Server

- [ ] 1.1 Add optional per-card `faces` to the `move` action (`shared/src/table.ts`, Zod schema) and apply it in `doMove` (`shared/src/reducer.ts`); verify with reducer tests: a move from two zones with mixed faces is one undo step and each card has the right face
- [ ] 1.2 In `logMove`, send each other owner whose cards were taken their own private notice (and keep the public line private as today) when a move takes from several players or mixes sources; verify with reducer tests for two hands plus a shared zone

## 2. Selection model

- [ ] 2.1 Change `useDeck.sel` to an ordered list of `{ zone, h }` with helpers (`selIn`, `selZones`, `selHs`) in `client/src/deck/store.ts`, and update pruning when cards leave their zone; verify with unit tests for adding across zones, order of first pick, and pruning
- [ ] 2.2 Make `toggleCard` add across zones and paint act only in the scrubbed zone (`client/src/deck/gestures.ts`); verify with the e2e scenario in 4.1

## 3. Dragging and toolbar

- [ ] 3.1 Update `dragSet` (`client/src/deck/handling.ts`) to return the whole selection grouped by zone for a selected card, and `endDrag` to send one `move` with `faces`; verify with handling unit tests for the grouping and the e2e scenario in 4.1
- [ ] 3.2 Update the selection toolbar in `client/src/deck/DeckTable.tsx` (count with zones, Reverse only for one zone, hide Flip/Rotate/Reverse when any card is in another player's zone) and full view's count and look in `client/src/deck/CardInfo.tsx`; verify with the e2e scenario in 4.1

## 4. Verification

- [ ] 4.1 Add e2e scenarios in `e2e/deckbound-table.spec.ts`: select in two hands/zones and see "N selected in M zones"; drag them to a pile in one move and Undo puts them back; the drop order and faces follow the rules; dragging an unselected card keeps the selection; full view Select adds from another zone; Flip works across zones and Reverse is hidden; update scenarios that relied on "another zone starts over"; run `npx playwright test --trace off` and `npm test`
