## 1. Data

- [ ] 1.1 `Area.asZones`, `slotShow`, `as` on `slotAdd` and `zoneAdd` (schema and reducer); `zonesMove` carries it; `slotRemove`, zone removal and area removal clean it; projection passes it on
- [ ] 1.2 Reducer tests: set and clear, refused for a shared zone or a slot not in the area, lock needed, added As zones, carried by a move (and the destination's own choice kept), cleaned on removal

## 2. Client

- [ ] 2.1 `areaItems`: As zones slots become zone items (one per shown copy) so overlap, compact and new rows apply; titles; edit buttons on the first copy only
- [ ] 2.2 Show as choices: Add zone sheet (One per player), Show zones from other areas, and the zone edit sheet ("In <area>: Show as")

## 3. Tests

- [ ] 3.1 e2e (phone): per-player overlapping P1 to P3 As zones in one area draw as an overlapped group while another area shows them By player; switching in the edit sheet changes only that area
- [ ] 3.2 Run `npm test` and `npx playwright test --trace off`
