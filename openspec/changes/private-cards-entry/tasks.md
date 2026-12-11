## 1. Implementation

- [x] 1.1 `pullPrivate(tableId)` helper (PrivateCards.tsx); the Decks sheet button uses it
- [x] 1.2 "+ Private cards" in the Areas row (and the Map dialog when folded): shown while seated and not pulled in; tap pulls in and switches to the "Private cards" area
- [x] 1.3 No cards yet: open the card maker at the table; after saving, pull in and switch

## 2. Tests

- [x] 2.1 e2e: the entry pulls Dave's cards in and shows the area, then is gone; Sam with no cards makes one from the entry and it arrives; a spectator sees no entry
- [x] 2.2 Run `npm test` and `npx playwright test --trace off`
