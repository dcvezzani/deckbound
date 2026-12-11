## Why

Full view's ring can show a hidden card from one's hand to everyone, but once it's shown there's no way to hide it again: Show disappears and nothing replaces it. The server has always supported stopping (`unshow`, and the older table screen had a Stop showing button); the current table just never offered it. Showing or hiding several hand cards also takes one card at a time.

## What Changes

- **Show becomes Hide in the ring:** on a card in one's own hand that one is showing, full view's ring offers Hide where Show was; it stops showing the card to everyone (the log says "Dave stopped showing a card").
- **Show and Hide on the selection bar:** when every selected card is in one's own hand, the bar offers Show (when any of them isn't shown to everyone) and Hide (when any of them is shown), acting on all the selected cards at once. They join the bar's actions after Point, paging with More… like the rest (selection-bar-pages).
- No server change.

## Capabilities

### New Capabilities

(none)

### Modified Capabilities

- `card-info`: the ring offers Hide on a card one is showing.
- `table-play`: the selection toolbar offers Show and Hide for cards in one's own hand.

## Impact

- client/src/deck/dial.ts: a `hide` action ("Hide"), offered instead of `show` when the card is shown (`shownTo` non-empty); unit test.
- client/src/deck/CardInfo.tsx: `hide` sends `unshow`.
- client/src/deck/DeckTable.tsx: SelBar gains Show (`show`, to everyone) and Hide (`unshow`) when the selection is all in one's own hand.
- Specs: written on top of selection-bar-pages and clone-private-card-at-table, which should be archived first (the ring's list includes Clone card).
- Tests: dial unit test; e2e showing a card from the ring and hiding it again, and showing and hiding two hand cards from the bar while another player watches.
