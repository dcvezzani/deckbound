## 1. Shared and server

- [ ] 1.1 `ZoneDefSchema` and API types; `zoneAdd` accepts `text`, `h`, `lockH`, `slots`, `slotSnap`
- [ ] 1.2 `saved_zones` table and `/api/zones` routes (list, save with replace, rename, delete; owner-only; limit)
- [ ] 1.3 Tests: reducer for the fuller `zoneAdd`; server routes (name taken, replace, privacy, rename, delete)

## 2. Client

- [ ] 2.1 Build a definition from a zone (positions fall back to current spots); "Save to My zones…" sheet with replace confirm
- [ ] 2.2 Add zone sheet: New / From My zones, list and Add
- [ ] 2.3 Zones page (`/zones`): list, rename, delete; Lobby link

## 3. Tests

- [ ] 3.1 e2e: save a free zone with positions, see it on Zones, pull a copy at another table (empty, with outlines, height and lock), rename and delete on Zones, a second player sees none
- [ ] 3.2 Run lint, `npm test` and `npx playwright test --trace off`
