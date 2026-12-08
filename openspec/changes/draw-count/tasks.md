## 1. Data

- [ ] 1.1 `TableSettings.drawCount` and `drawCount` on the `settings` action (shared/src/table.ts, reducer); setups: schema, plan, recordSetup, applySetup (shared/src/setups.ts, reducer); projection passes it on
- [ ] 1.2 Reducer tests: setting the default (host only, bounds), recorded in a saved setup, applied from a setup, 1 for an older setup

## 2. Client

- [ ] 2.1 client/src/lib/drawCount.ts (get / set / clear per table and player, storage fallback, `drawCountFor`) with unit tests
- [ ] 2.2 Pile sheet: "Draw N" button (tap draws N, hold or right-click opens the picker, label and hint) and the picker (1 to 5, stepper to 20, Use table default)
- [ ] 2.3 Table settings: Default draw count; setup editor: Default draw count

## 3. Tests

- [ ] 3.1 e2e (phone): tap draws the count; hold picks 3 without drawing and the label reads Draw 3; the host's default applies to a player who never picked; Use table default; a setup carries the default
- [ ] 3.2 Run `npm test` and `npx playwright test --trace off`
