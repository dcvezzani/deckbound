## 1. Implementation

- [ ] 1.1 `client/src/lib/deckOrder.ts`: `moveCards`, `duplicateCards`; unit tests (run up/down, gather, before a card, top/bottom, no-op, duplicate naming and selection)
- [ ] 1.2 `DeckSelFooter`: fixed footer replacing the top bar; ↑ ↓, Move to…, Duplicate, Edit…, Remove, Select all, Clear; disabled states; page padding
- [ ] 1.3 Compact mode with More… (Move to…, Duplicate, Remove, Select all)
- [ ] 1.4 Move to… sheet: To the top, To the bottom, Before a card

## 2. Tests

- [ ] 2.1 e2e on a desktop: move a run, gather, Move to… Before, Duplicate, Discard undoes
- [ ] 2.2 e2e on a phone: footer stays in view after scrolling; compact with More…
- [ ] 2.3 Update existing e2e that use the selection bar; run lint, `npm test` and the full e2e suite
