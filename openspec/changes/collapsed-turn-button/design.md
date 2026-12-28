## Context

The header (`client/src/deck/DeckTable.tsx`) shows the mode pill (`data-testid="mode-chip"`, a tap opens `{ kind: 'mode' }`), Undo, the ▴/▾ collapse toggle (`headerHidden`, per table, from `useHand`) and Settings. The active player's Next (`.dk-next`) is joined to their chip and sends `{ type: 'endTurn' }`. Holds elsewhere use `HOLD_MS` (500 ms) from `gestures.ts`.

## Decisions

- **When the pill is a turn button**: `headerHidden && view.mode === 'turn' && !view.me.spectator`. Otherwise the pill is unchanged.
- **Label and tap**: active (`view.turn.active === view.me.seatId`): "Next", a tap sends `endTurn`. Others: `${seatName(view, active)}'s turn`, a tap shows a toast "It's <name>'s turn".
- **Hold**: pointer down starts a `HOLD_MS` timer; firing it opens the switch sheet and swallows the click that follows; moving more than a few pixels or lifting early cancels it. Keyboard: Enter/Space is the tap; the switch sheet stays reachable through the header (expand it, then tap the pill). `aria-label` names both ("Next: hold to switch to real-time", "Sam's turn: hold to switch to real-time"), `title` says the same.
- **Look**: the active player's pill uses the Next styling (`dk-next` colours) so it reads as the turn action.

## Risks / Trade-offs

- A slow tap could open the switch sheet → 500 ms matches the app's other holds, and the sheet still asks before switching.

## As built

- `ModePill` in `DeckTable.tsx` replaces the header's pill markup. As a turn button it keeps `data-testid="mode-chip"`, with the visible label "Next" or "<name>'s turn" and `aria-label` "<label>: hold to switch to real-time". The hold timer is `HOLD_MS`. A hold that fires, or a press that slides more than 10 px, swallows the click that follows. A context menu is suppressed.
- `deck.css`: `.dk-pill-turn` (no text selection or callout on a hold) and `.dk-pill-turn.mine` (Next colours).
- e2e: "collapsed-turn-button" in `e2e/deckbound-table.spec.ts` (phone, two players); the whole file passed locally (63).
