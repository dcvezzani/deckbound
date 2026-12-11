## 1. Implementation

- [ ] 1.1 `dial.ts`: `'delete'` ("Delete card") after `'clone'`, only on the viewer's own private card; add to `closesRing`; unit test (owner sees it, others don't)
- [ ] 1.2 `CardInfo.tsx`: delete → `DELETE /api/private-deck/cards/:id`; on `{confirm, tables}` ask "Delete "<name>" from your private cards? It leaves every table it's on: <tables>." and retry with `?confirm=1`; cancel changes nothing
- [ ] 1.3 After delete, full view steps to the next card in the zone, or closes when none is left

## 2. Tests

- [ ] 2.1 e2e: owner deletes a private card from full view at a table; it is gone from the table and from Decks; cancelling keeps it; another player sees no Delete card
- [ ] 2.2 Run `npm test` and `npx playwright test --trace off`
