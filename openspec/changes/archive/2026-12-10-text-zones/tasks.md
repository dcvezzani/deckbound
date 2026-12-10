## 1. Model and server

- [x] 1.1 `'text'` layout, `Zone.text`, `zoneText` action (schema); text zones refuse cards; zoneAdd/zoneUpdate rules (shared)
- [x] 1.2 `zoneText` in the reducer: always allowed for seated players, log with the text; per-player switching keeps text as designed
- [x] 1.3 `ZoneView.text` in the projection
- [x] 1.4 Setups: text zones and text in the schema, checks, record, expand, apply
- [x] 1.5 Unit tests: add and edit, refused moves, spectator refused, Strict turn rule does not block, per-player copies, log text, setups round-trip

## 2. Client

- [x] 2.1 Text layout in + Add zone and the zone settings; the setup editor's Text layout and text field
- [x] 2.2 `TextZone` body with fitted text and the empty hint
- [x] 2.3 Hold (or tap when empty) opens the edit sheet; Save sends `zoneText`
- [x] 2.4 Change glow with the editor's name for other players; reduced-motion outline

## 3. Tests

- [x] 3.1 e2e: add a Text zone, write a reminder, others see it with the glow and the log line; drop a card on it and it returns; a one-per-player Status edited by another player; a setup with a text zone applied to a new table
- [x] 3.2 Run `npm test` and `npx playwright test --trace off`
