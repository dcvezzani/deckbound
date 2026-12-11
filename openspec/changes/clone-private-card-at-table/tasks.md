## 1. Implementation

- [x] 1.1 dial.ts: `clone` ("Clone card") after `edit`, when `canEdit`; unit test
- [x] 1.2 PrivateCardMaker: optional `title` prop
- [x] 1.3 CardInfo: the ring's `clone` opens the maker with the card's face and title "Clone card"; Save calls `savePrivateCard(face)` with no id; Close makes nothing

## 2. Tests

- [x] 2.1 e2e: Dave clones "No touchie" from full view as "Yes touchie" and both are in his pile and in Decks; a cancelled clone makes nothing; Sam sees no Clone card on Dave's card
- [ ] 2.2 Run `npm test` and `npx playwright test --trace off`
