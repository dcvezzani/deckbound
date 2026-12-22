## Why

Saving a table as a setup records each zone's settings and how many cards it deals, but not where cards sit in a free zone. Applying the setup deals every card without a spot, so they are all drawn at the same default place: a laid-out Pyramid comes back as one stack.

## What Changes

- Saving a setup records each free zone's card spots in stacking order (bottom to top). A per-seat free zone records one copy's spots, used for every copy.
- Applying a setup places the cards dealt into a free zone on those spots in order (1st card on the 1st spot), so the layout and its overlaps come back.
- Cards beyond the recorded spots, and free zones with no recorded spots (older setups, ones built in the editor), fan out from the last spot (or the default spot) the way several dropped cards do, instead of piling up on one spot.
- Changing a zone's layout away from Free in the setup editor drops its spots.
- Faces are unchanged: they still come from the zone's face-down and face-up counts; a fixed deal keeps exact faces.

## Capabilities

### New Capabilities

### Modified Capabilities

- `table-setups`: setups carry free-zone card spots.

## Impact

- `shared/src/setups.ts`: `SetupZone.spots` (schema, max one per dealt card, y up to `FREE_Y_MAX`), recorded by `recordSetup`, passed through `expandSetup` to `PlanZone`.
- `shared/src/reducer.ts` (`applySetup`): place free-zone cards on spots, cascade the rest.
- `client/src/pages/Setups.tsx`: drop spots when the layout leaves Free.
- Unit tests and an e2e test.
