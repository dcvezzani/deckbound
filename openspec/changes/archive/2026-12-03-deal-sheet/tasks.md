# Tasks

## 1. Deal sheet

- [x] 1.1 Replace the pile sheet's inline deal form with a Deal button that opens a Deal sheet (count stepper, recipient toggles per seated player with Everyone and Just me, face down or up) sending `deal` with the chosen seats; verify in the browser at phone width that the sheet fits without scrolling sideways
- [x] 1.2 Show the server's shortfall notice after dealing; verify an e2e scenario that dealing 5 each to three players from a 7-card pile reports 7 dealt
- [x] 1.3 Add e2e scenarios to `e2e/deckbound-table.spec.ts` for Just me with 3 and for dealing 2 to one player only, and update the existing deal helper; verify `npm run test:e2e` passes

## 2. Integration

- [x] 2.1 Run `npm run lint`, `npm test` and `npm run test:e2e` and verify all pass

## Workflow follow-up

- Archive `card-info` before archiving this change (both modify "Pile actions").
- Archive the change after it is deployed and checked.
