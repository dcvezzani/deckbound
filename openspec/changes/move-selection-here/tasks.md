## 0. One actions sheet for every zone

- [ ] 0.1 `PileSheet` → `ZoneSheet` with actions gated by layout; sheet kind `pile` → `zone`
- [ ] 0.2 Zone headers and overlapped headers open the sheet; remove `ZoneMenu` and its styles
- [ ] 0.3 Update e2e tests that used the header menu (Point out on a zone)

## 1. Move selected cards here

- [ ] 1.1 `selectionMove(view, hs, zoneId)` in gestures.ts, shared with the drop (faces; free-zone positions)
- [ ] 1.2 `MoveHere` item first in `ZoneSheet`; hidden for spectators and on a zone holding every selected card
- [ ] 1.3 On success: clear the selection, mark dropped, close the sheet

## 2. Hint

- [ ] 2.1 One-time hint above the selection toolbar with ×; localStorage `dk-hint-move-here`

## 3. Tests

- [ ] 3.1 e2e: a spread's and a text zone's sheets offer their actions; select in Captured, move to a column via its sheet; to a pile in another area; not offered on the source zone; one Undo; the hint shows once
- [ ] 3.2 Run lint, `npm test` and `npx playwright test --trace off`
