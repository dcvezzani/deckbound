## 1. Implementation

- [ ] 1.1 table.ts: `settings.privatePull`; `applySetup` sets/clears it with `privateGroup`
- [ ] 1.2 reducer `pullPrivate`: make the per-player "Private cards" pile in the Private area (slot `<group>:*`) and set `privateGroup` when missing; convert named piles of seated owners; unit tests
- [ ] 1.3 reducer `unloadDeck`: keep the pile copy and the Private area; `deckDefs`: missing home falls back to the owner's copy; unit tests
- [ ] 1.4 server: late joiners and apply pull in only when `privatePull`; unit tests (a pull-made group doesn't auto-pull Kim; a setup does)
- [ ] 1.5 Update server tests and e2e tests that find "Dave's cards" piles

## 2. Tests

- [ ] 2.1 e2e: Dave and Bill pull in at a plain table; Private shows both piles by player; Dave edits Main, Show zones from other areas, Private cards as the viewed player's copy; Dave sees only his pile in Main and Bill only his
- [ ] 2.2 Run `npm test` and `npx playwright test --trace off`
