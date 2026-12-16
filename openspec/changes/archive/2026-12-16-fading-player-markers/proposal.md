## Why

Player markers (the initials badge on cards another player placed) stay on forever and sit over the card's top-left corner, covering numbers and titles. They matter just after a move: who played it and from where. The rest of the time they're in the way.

## What Changes

- A card's marker shows for **5 seconds** after another player's move lands on the viewer's screen, one timer per move; then it clears. Reloading or joining shows none.
- **Show markers**: a per-device setting, off by default; on, every card shows its marker as today.
- The zone a card left (or its stand-in: another player's chip, an area's tab) glows briefly in the mover's color, like the destination does. The slide is unchanged.
- Full view and the lens always show the marker.
- **Info**: the panel keeps Host, Mode and Areas; its main button is **Leave table** on a tap (asks first), and a press that slides opens a ring with **Decks**, **Settings** and **Show/Hide markers**. Spectators get those as plain buttons.
- Full view's dial becomes a general dial (any items, an optional tap action) shared by full view and Info.

## Capabilities

### New Capabilities

### Modified Capabilities

- `table-play`: markers fade after 5 seconds unless Show markers is on; the source zone glows on a move; Info's panel uses a dial.

## Impact

- `client/src/deck/CardDial.tsx`, `dial.ts`: a general dial; full view's Select dial uses it.
- `client/src/deck/DeckTable.tsx`: Info panel; `Card` shows a marker only when recent or Show markers is on.
- `client/src/deck/anims.ts`: records recent moves (card and time) and glows the source.
- A small client store for recent movers and the Show markers setting (localStorage).
- No server or protocol change: `card.by` stays as it is.
