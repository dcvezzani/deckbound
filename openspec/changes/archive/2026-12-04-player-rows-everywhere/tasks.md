# Tasks

## 1. Area items

- [x] 1.1 In `areaItems` (`client/src/deck/store.ts`), turn viewed and pinned per-player slots into groups holding the copy they show, and merge consecutive per-player groups into one players block; drop `owned`; verify with unit tests for viewed copies, pinned copies, a mixed run, a lone zone and a shared zone splitting a run

## 2. Rendering

- [x] 2.1 Update `PlayersBlock` and the board in `client/src/deck/DeckTable.tsx` for blocks built from any copies form (rows from the zones' seats, short titles, edit chips per slot with their exact slot), and remove the plain-zone path for pinned copies; verify in 3.1 that edit mode can move and remove a viewed copy inside a row

## 3. Verification

- [x] 3.1 Add an e2e scenario in `e2e/deckbound-table.spec.ts`: P1 to P7 shown as the viewed player's copies appear as one row marked with the shown player, seven compact columns; tapping another chip shows that player's row; a lone viewed-copy zone appears as a row; a shared zone between two player zones splits them; update scenarios that relied on the old layout; run `npx playwright test --trace off` and `npm test`
