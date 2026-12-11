## Context

Each viewer's projection gives cards opaque handles. `refreshHandles` gives a card a fresh handle when it was touched and the viewer cannot see it, so face-down cards cannot be followed; it already returns the old handles of renamed cards (used for move animations). The selection (deck store) and full view hold handles, so a flip that hides a card from the player who flipped it loses it: the toolbar's Flip clears the selection, and full view follows the card's place in the zone for a few seconds after a ring action.

## Goals / Non-Goals

**Goals:** repeat Flip, Rotate and Reverse on the same selection without reopening More…; the selection and full view keep the right cards.

**Non-Goals:** keeping the selection through moves, shuffles, cuts or deals; changing who can see what.

## Decisions

- **Who learns the new handles.** Only the player whose action renamed the cards, and only for `flip`, `rotate` and `reverseCards` (the toolbar and ring actions). These are deterministic: the actor already knows where each card went, so telling them its new handle reveals nothing. Never for `shuffle`, `cut`, `deal`, `gather` or moves of hidden cards, where it would reveal an order.
- **Wire.** `TablePatch.renamed?: Record<string, string>` (old handle to new), in the acting player's own patch. The session passes `{ type, actor }` of the applied action to `patch`, which adds the map when `actor` is the recipient and the type is one of the three.
- **Client.** On a patch with `renamed`, the deck store replaces old handles in the selection (and the selection's zone memory) before the zones update renders. Full view resolves its card through `followHandle` (a small old-to-new map the table store keeps) while rendering, since its own state update would land a render after the table's; the `keepPlace` fallback is removed.
- **The menu.** `SelMore` keeps itself open after Flip, Rotate and Reverse; it closes on a press outside (capture phase), on Escape, when the selection clears, or when More… is replaced (the selection now includes another player's hand). Flip no longer calls `clearSel()`.
- **Reverse.** Stays offered only when the selection is in one zone; after reversing, the cards stay selected in their new order.

## Risks / Trade-offs

- A dropped or reordered patch could leave a stale handle in the selection → the next action answers STALE and the client clears the selection, as today.
- A player could learn the handle of a card they turned face down and follow it until the next move or shuffle → they just turned it over in place and know where it is; any later move, shuffle or cut renames it again for them too.
