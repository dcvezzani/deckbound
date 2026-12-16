## Context

`card.by` is the seat that last moved a card into its zone (reducer, `forgetMovers`). `moverOf` turns it into a badge drawn by `CardFace` (`.mover-badge`, top-left). `useTableAnims` plays each server animation batch (`anims.list`, `kind: 'move' | 'deal'` with `actor` and `items: { card, from, to }`), outlining the destination. Full view's `SelectDial` (CardDial.tsx) is a press-and-slide ring tied to card `DialAction`s with Select as its tap. Info is a drawer tab in DeckTable listing Host, Mode, Areas and buttons for Decks, Table settings and Leave table.

## Decisions

- **Recent moves, client side.** When a `move` batch from another player plays, record each moved card's handle with an expiry 5 s ahead, per batch (separate timers). `Card` shows `moverOf` only when the handle is recent or Show markers is on. A re-render at expiry clears it (one timeout per batch). Handles that change when a card is flipped out of sight simply lose their marker early, which is fine.
- **What counts.** Moves by another player that set `by` (not deals, setups or shuffles, which clear `by`). My own moves never show a marker, as today.
- **Show markers** lives in the deck store with localStorage (try/catch), default off.
- **Full view and lens** pass the marker regardless.
- **Source glow.** In `flyMoves`, outline the source zone (from the snapshot) or its stand-in (chip, tab) with the same outline used for the destination.
- **General dial.** `Dial` takes `items: { key, label }[]`, a centre tap action and label, `onAct(key)` and `closes(key)`. `SelectDial` becomes a wrapper with card actions; Info uses it with `leave` as the tap and `decks`, `settings`, `markers` as items. Placement (`ringCentre`) already keeps the ring on screen.
- **Spectators**: no Leave table today; the ring items render as plain buttons.

## Risks / Trade-offs

- **Hidden gesture** on Info's button → the panel says "Hold and slide for more".
- **Out-of-sight moves** (another area) still start the 5 s when the batch arrives; switching to that area later may show nothing → accepted; Show markers covers it.
