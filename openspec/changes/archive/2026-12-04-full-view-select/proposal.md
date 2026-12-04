# Proposal

## Why

Full view is the best place to look closely at cards, but a player cannot select a card there: they have to close it, find the card again in a crowded row and tap its thin strip. Drags and side taps already step through cards in full view, so selecting needs its own control that does not change how navigation works.

## What Changes

- Full view gets a **Select** button between the previous and next buttons, in Card and Details mode. It toggles the card shown in and out of the selection, and shows as pressed ("Selected") while the card is selected.
- In Card mode, tapping the middle third of full view (the middle band for a column, which steps up and down) also toggles the card. That tap did nothing before. Side taps, jogging, flicking, momentum, and a touch that stops momentum are unchanged.
- Details mode keeps no tap zones; the button selects there.
- A selected card shows the selection outline and a check mark in full view, and full view shows how many cards are selected.
- Full view uses the table's selection: one zone at a time, the same cards the player may select on the table, and selecting in another zone starts a new selection. When full view closes, the selection toolbar shows the selection.

## Capabilities

### New Capabilities

### Modified Capabilities
- `card-info`: full view can select and deselect cards with a button and, in Card mode, a tap on its middle third.

## Impact

- `client/src/deck/CardInfo.tsx` (FullView: button, middle-third tap, selected look, count) and a shared toggle helper with the table's tap selection in `client/src/deck/gestures.ts` or `store.ts`.
- `client/src/deck/deck.css` for the selected look and the button.
- e2e: a full-view selection scenario in `e2e/deckbound-table.spec.ts`.
