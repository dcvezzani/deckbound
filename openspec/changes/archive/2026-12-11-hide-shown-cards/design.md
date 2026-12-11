## Context

The ring (dial.ts) offers `show` on a card in one's own hand that isn't face up (`zone.kind === 'hand' && zone.seatId === me && !card.faceUp`); CardInfo sends `{ type: 'show', cards, to: 'all' }`. The holder's CardView carries `shownTo` while a card is shown. The reducer's `unshow` clears `shownTo`/`shownBy` for cards the actor showed or that are in their own hand. The selection toolbar (SelBar, selection-bar-pages) builds an ordered action list and pages it.

## Goals / Non-Goals

**Goals:** undo a show from where it was done; show or hide several hand cards at once.

**Non-Goals:** showing to chosen players (still everyone); a zone-wide "hide all"; changing the server.

## Decisions

- **Hide replaces Show in the ring.** `dialActions` checks `card.shownTo?.length`: shown → `hide` in Show's slot, else `show` as today. So the ring never offers both and the slot stays put. `hide` sends `{ type: 'unshow', cards }`.
- **The bar decides from all selected cards.** SelBar gets `inMyHand` (every selected card's zone is the player's own hand) and the selected CardViews' shown state. Show when any isn't shown to everyone (`!shownTo?.includes('*')`), Hide when any has `shownTo` non-empty; both may show at once for a mixed selection. They sit after Point, so on a phone they're on the first page or the next one.
- **Handles stay put.** Show and unshow don't move cards or change what the holder sees, so the selection's handles don't change.
- **Specs on top of earlier changes.** The ring requirement already lists Clone card (clone-private-card-at-table) and the toolbar requirement it joins is selection-bar-pages'; both should be archived before this one.

## Risks / Trade-offs

- **Another page on the phone bar** → Show and Hide appear only for hand selections, where Flip and Reverse matter less; More… still reaches everything.
