## 1. Data

- [x] 1.1 `Zone.overlap` (shared/src/table.ts) through `zoneAdd` / `zoneUpdate` (reducer), the view (server projection, protocol) and setups (shared/src/setups.ts); reducer and setups round-trip tests
- [x] 1.2 Add zone and Edit sheets (client/src/deck/DeckTable.tsx): "Overlap with neighbouring columns" checkbox for column zones, next to Compact

## 2. Layout

- [x] 2.1 `zoneRuns` gains an overlap run (two or more consecutive overlap columns, split by new row); unit tests
- [x] 2.2 Pure helpers in handling.ts: a column's cascade height and the column under a point; unit tests
- [x] 2.3 Group component: header strip, overlapping columns at 64 px (80 px wide screens), z-order, a header strip that is never covered, the scrubbed or resting column in front; CSS

## 3. Gestures

- [x] 3.1 Header scrub (gestures.ts): a press on a header, or a sideways start on the group's space without a card, picks a column along the headers (spread order kept), then scrubs down the picked column as any column scrub with it in front; back up or sideways picks again; look only; rest in front on lift down a column; a vertical start on empty space scrolls the board

## 4. Tests

- [x] 4.1 e2e (phone): seven overlap columns on one line with corner indexes visible; P4 new row splits the group; drop on P3's visible strip, on its header and below its cards each lands in P3
- [x] 4.2 e2e (phone): a vertical swipe on empty space scrolls; slide along the headers to P5: P5 is picked, not in front, its top card in the loupe; down to its third card: P5 in front; lift: it rests there magnified, same height, no header covered; tap and paint two more: three selected; pull the second card sideways: the run moves
- [x] 4.3 Run `npm test` and `npx playwright test --trace off`
