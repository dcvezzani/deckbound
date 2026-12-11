## 1. Implementation

- [ ] 1.1 shared: `SetupContent.privateHome`; `recordSetup` skips private decks and their piles and records `privateHome`; unit tests
- [ ] 1.2 Table: `settings.privateHome` set when applying a setup (zone id or per-seat group); server apply maps the key
- [ ] 1.3 reducer `pullPrivate`: home in the actor's copy (or the shared zone) when `privateHome` resolves; fall back to today's pile; unit tests
- [ ] 1.4 Setup editor: "Private cards go to" select

## 2. Tests

- [ ] 2.1 e2e: a table with Dave's private cards moved to a per-player zone, saved as a setup (no private slot; Private cards go to that zone); applied at a new table, Sam taps + Private cards and his cards land in his copy
- [ ] 2.2 Run `npm test` and `npx playwright test --trace off`
