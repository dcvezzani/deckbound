## 1. Implementation

- [ ] 1.1 shared: `SetupZone.private`, `SetupArea.private`; `recordSetup` skips private decks as slots, records the per-seat private pile, the Private area and areas that show the piles; unit tests
- [ ] 1.2 reducer: `applySetup` sets `settings.privateGroup`; `pullPrivate` homes in the actor's copy when set, else today's pile in an area named "Private"; unit tests
- [ ] 1.3 server: applying a setup with private cards pulls in each seated player's private deck; players without cards skipped
- [ ] 1.4 Setup editor: "Include players' private cards" switch adding/removing the private pile and Private area
- [ ] 1.5 Rename the area to "Private" and update tests that find it by name

## 2. Tests

- [ ] 2.1 e2e: a table with Dave's and Sam's private cards pulled in and shown in Main, saved as a setup (no private slot; the switch on); applied at a new table, both piles fill and Main shows them; Kim sits later and + Private cards fills her pile
- [ ] 2.2 Run `npm test` and `npx playwright test --trace off`
