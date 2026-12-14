## 1. Implementation

- [x] 1.1 `PlayersBlock`: no `forceCompact`; a zone is compact by its own setting
- [x] 1.2 deck.css: player-row zones wrap like the board; compact ones keep narrow columns; header name and count never overlap

## 2. Tests

- [x] 2.1 Update e2e tests whose P1–P7 player rows expect compact columns to mark those zones Compact
- [x] 2.2 e2e: a by-player spread that is not compact shows a player's two cards side by side at full size, and its header name and count don't overlap
- [x] 2.3 Run `npm test` and `npx playwright test --trace off`
