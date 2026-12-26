## 1. Shared

- [x] 1.1 `TableEngine.history` (max 50): push after table-changing actions, cleared by membership changes
- [x] 1.2 `rewind { to }` action: restore like Undo, announce log line, push as a new state, undoable
- [x] 1.3 `TableView.rewindable`
- [x] 1.4 Unit tests: rewind N actions, Cancel is a no-op (no action), Undo of a rewind, 50 limit, seat change limit, rewinding past a rewind

## 2. Client

- [x] 2.1 Log entries that can be gone back to are buttons
- [x] 2.2 Confirm sheet listing the undone actions; Go back sends `rewind`

## 3. Tests

- [x] 3.1 e2e: two players; Dave goes back three actions after confirming; Sam is told; the cards are back; Undo restores
- [x] 3.2 Run lint, `npm test` and `npx playwright test --trace off`
