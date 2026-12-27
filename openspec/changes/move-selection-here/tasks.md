## 1. Move selected cards here

- [ ] 1.1 `selectionMove(view, hs, zoneId)` in gestures.ts, shared with the drop (faces; free-zone positions)
- [ ] 1.2 `MoveHere` item in the pile sheet and `ZoneMenu` (including overlapped headers); hidden for spectators and on a zone holding every selected card
- [ ] 1.3 On success: clear the selection, mark dropped, close the sheet or menu

## 2. Hint

- [ ] 2.1 One-time hint above the selection toolbar with ×; localStorage `dk-hint-move-here`

## 3. Tests

- [ ] 3.1 e2e: select in Captured, move to a column via its header menu; to a pile in another area; not offered on the source zone; one Undo; the hint shows once
- [ ] 3.2 Run lint, `npm test` and `npx playwright test --trace off`
