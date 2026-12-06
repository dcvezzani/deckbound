## 1. Data

- [ ] 1.1 `Zone.face` (shared/src/table.ts) through `zoneAdd` / `zoneUpdate` (null clears; refused for hands), setups (schema, plan, expand, record, apply) and the view (protocol, server projection)
- [ ] 1.2 `doMove` applies the zone's face over the move's face for every card; reducer tests: from a hand and from a column into Default, Face up and Face down zones; a multi-zone move; a move within the zone; Flip afterwards; setup apply keeps its counts; setups round trip

## 2. Client

- [ ] 2.1 Face on arrival select (Default, Face up, Face down) in the Add zone and Edit sheets for every layout but counters

- [ ] 2.2 Pure `landingFace` (zone face, default, turned) with unit tests; `endDrag` sends each card's face from it
- [ ] 2.3 Turn over while carrying: `drag.turned`, the button (second-finger tap, ignored by the drag) and the F key; reset at each drag
- [ ] 2.4 Ghost shows the landing face over the hovered zone (face, back, or back marked Face up for an unseen card)

## 3. Tests

- [ ] 3.1 e2e (phone): a hand card dropped on a Face down pile lands face down; a face-down column card moved to a Face up spread turns up; a Default column keeps today's behaviour; Turn over plays a hand card face down on a Default column and turns a stock card face up onto a Default pile; the zone still wins; the ghost shows a back over a Face down zone
- [ ] 3.2 Run `npm test` and `npx playwright test --trace off`
