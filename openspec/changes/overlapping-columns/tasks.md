## 1. Data

- [ ] 1.1 `Zone.overlap` (shared/src/table.ts) through `zoneAdd` / `zoneUpdate` (reducer), the view (server projection, protocol) and setups (shared/src/setups.ts); reducer and setups round-trip tests
- [ ] 1.2 Add zone and Edit sheets (client/src/deck/DeckTable.tsx): "Overlap with neighbouring columns" checkbox for column zones, next to Compact

## 2. Layout

- [ ] 2.1 `zoneRuns` gains an overlap run (two or more consecutive overlap columns, split by new row); unit tests
- [ ] 2.2 Pure helpers in handling.ts: column lefts for a group (via `telescopeLayout`) and the opened column's cascade step with its floor; unit tests
- [ ] 2.3 Group component: header strip, overlapping columns at 64 px (80 px wide screens), z-order, opened column with bigger cards and tighter cascade; CSS

## 3. Gestures

- [ ] 3.1 Header strip scrub (gestures.ts): sideways slide telescopes the group, rest on lift, a press outside clears; card presses keep the column gestures

## 4. Tests

- [ ] 4.1 e2e (phone): seven overlap columns on one line with corner indexes visible; P4 new row splits the group; drop on P3's visible strip lands in P3
- [ ] 4.2 e2e (phone): slide along the headers and lift over P5: P5 open and about as tall; slide down its cards: loupe follows; pull the second card sideways: the run moves
- [ ] 4.3 Run `npm test` and `npx playwright test --trace off`
