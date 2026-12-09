## Context

`DeckTable` (client/src/deck/DeckTable.tsx) sets `seenHand` from `viewSeat` and draws it on the board as `OtherHand` (around line 527): a `dk-zone k-hand other` section with `data-t="zone:<hand>"`, the player's name and count, `Watchers`, and Show/Hide (`view`/`unview`). The player's own hand is `HandDock` (around line 1070): a `dk-dock` section, also `data-t="zone:<hand>"`, that collapses (`handCollapsed`: view setting, manual choice, `carried`/`flash`/`hold`), holds "Back to your view", ☺ and ▾. Drops resolve through `data-t` hover targets; holding over a hand row opens the drop lens (`HOLD_MS`). Spectators have no `HandDock`.

## Goals / Non-Goals

**Goals:** both hands at the bottom while viewing another side; the board identical in layout on every side; quick moves between the two hands.

**Non-Goals:** more than one other hand at once (chips still take drops for everyone); any server, protocol or Show rule change; changing the dock on one's own side.

## Decisions

- **Structure.** `HandDock` takes an optional `other` hand. With it, the dock renders `.dk-dock.split` holding two `.dk-pane` sections: the viewed player's on the left, one's own on the right. Each pane keeps its own `data-z` / `data-t="zone:<id>"` and `aria-label` ("Sam's hand", "Your hand"), so hover, drops, selection and the lens work per pane with no new target kinds. `OtherHand` is removed from the board.
- **Focus state.** A dock-local `focus: 'other' | 'mine'`, reset to `'other'` whenever `viewSeat` changes. A tap (pointerup with no drag) inside a pane focuses it; a press on a card still selects or drags as usual, so the tap rule is "a press in the narrow pane focuses it and does nothing else".
- **Hover to focus.** While carrying, hovering the narrow pane for `HOLD_MS` focuses it (reusing the hold timer that opens the lens); holding on the focused pane opens the lens as today. Releasing on either pane adds at the end, as today.
- **Widths.** CSS grid `grid-template-columns: var(--a) var(--b)` with the focused side `minmax(0, 7fr)` and the other `minmax(0, 3fr)`, transitioned (150 ms; none under reduced motion). The row's existing fit-to-width overlap does the squeezing; below about 90 px a pane shows its top card as a stack with the count badge.
- **Headers.** The viewed pane: name, count, `Watchers`, Show/Hide, Back to your view. One's own pane: "You" and count (and `Watchers` naming anyone viewing it with Show). ☺ and ▾ sit at the right end of the dock's header line; in the narrow pane only name and count show (buttons stay reachable after focusing it).
- **Collapse.** `collapsed` folds the whole dock into the thin bar as today; `carried` counts a hover on either pane; arrival flashes count either hand's growth (one's own as today, the other's too while it is shown).
- **Spectators.** With no own hand, the dock renders only the viewed pane, full width, with the existing "hands stay hidden" note.
- **Shared phone.** "Mine" is always `view.me`'s hand, so a guest switch re-renders the right pane with the guest's hand and keeps viewing state as today.

## Risks / Trade-offs

- A tap in the narrow pane focuses it rather than selecting a card → selection needs one extra tap there; acceptable, since the narrow pane's cards are too small to pick reliably.
- Very narrow phones (≤ 360 px): 30% is ~100 px → the stack fallback keeps it a usable drop target.
- e2e tests that look for the other hand on the board (`.dk-board` "Sam's hand") must look in the dock.
