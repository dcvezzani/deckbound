## 1. Data

- [x] 1.1 `Zone.overlap` (shared/src/table.ts) through `zoneAdd` / `zoneUpdate` (reducer), the view (server projection, protocol) and setups (shared/src/setups.ts); reducer and setups round-trip tests
- [x] 1.2 Add zone and Edit sheets (client/src/deck/DeckTable.tsx): "Overlap with neighbouring columns" checkbox for column zones, next to Compact

## 2. Layout

- [x] 2.1 `zoneRuns` gains an overlap run (two or more consecutive overlap columns, split by new row); unit tests
- [x] 2.2 Pure helpers in handling.ts: column lefts for a group (via `telescopeLayout`) and the opened column's cascade step with its floor; unit tests
- [x] 2.3 Group component: header strip, overlapping columns at 64 px (80 px wide screens), z-order, opened column with bigger cards and tighter cascade; CSS

## 3. Gestures

- [x] 3.1 Free scrub (gestures.ts): a press on a header or the group's space without a card scrubs both ways until lift (x picks the column, y the card; look only, never paints); rest on lift on the column and card; a press outside clears; card presses keep the column gestures (painting from the rest works as in any column)

## 4. Tests

- [x] 4.1 e2e (phone): seven overlap columns on one line with corner indexes visible; P4 new row splits the group; drop on P3's visible strip, on its header and below its cards each lands in P3
- [x] 4.2 e2e (phone): press a header, slide across to P5, down its cards and across to P6: the loupe follows and the selection is unchanged; lift over P5's third card: P5 stays open and about as tall with that card magnified; tap a card and paint down two more: three selected; pull the second card of a column sideways: the run moves
- [x] 4.3 Run `npm test` and `npx playwright test --trace off`
