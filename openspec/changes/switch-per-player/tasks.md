## 1. Data

- [ ] 1.1 `zoneSetPerPlayer` action (shared/src/table.ts); reducer: shared → per-player (copies in place, cards to the editor's copy, slot and Show as in the edited area) and per-player → shared (gather by seat order, rewrite `group:*`/`group:<seat>` slots, drop their as-zones entries); log both ways
- [ ] 1.2 Reducer tests: both directions with cards, a free zone's positions kept, other areas keep showing the zone, a slot of every copy becomes the shared zone, not the area's editor refused, hands refused

## 2. Client

- [ ] 2.1 Edit sheet: One per player checkbox (not for hands); when newly ticked, the copies choice and Show as; Save sends the switch then other changes

## 3. Tests

- [ ] 3.1 e2e: two players; Dave makes a shared spread holding a card one per player (the card is in his copy, Sam has an empty copy), then shared again (cards gathered)
- [ ] 3.2 Run `npm test` and `npx playwright test --trace off`
