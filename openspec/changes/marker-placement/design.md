## Context

- The marker is `<span class="mover-badge">` in `CardFace` (`client/src/components/Card.tsx`), absolutely positioned at `left: 2px; top: 2px` (`styles.css`), shown per `markers.ts` (fading, Show markers).
- Table decks are `TableDeck` in the table state (`shared/src/table.ts`), sent to clients as `TableDeckView` (`shared/src/protocol.ts`). Table actions are `ActionSchema` entries handled in `shared/src/reducer.ts`, logged with `log(...)`, and covered by Undo.
- Full view's ring actions come from `dialActions` (`client/src/deck/dial.ts`) and are handled by `doAction` in `CardInfo.tsx`.

## Decisions

- **Spot**: `markerSpot?: { x: number; y: number }`, the badge's centre as fractions of the card's width and height (0..1); absent = top-left (today's look). Added to `TableDeck` and copied into `TableDeckView`.
- **Action**: `{ type: 'markerSpot', deck: string, spot: { x, y } | null }` (null resets). Any seated player; refused for spectators and unknown decks; values clamped to 0..1. The reducer sets or deletes `deck.markerSpot` and logs "<name> moved the <deck> markers" (or "reset the <deck> markers"). Undo as for other actions.
- **Rendering**: `CardFace` finds the card's deck (it already has `decks`) and, with a spot, places the badge's centre there with CSS that keeps it inside the card at any size: `left: clamp(10px, x * 100%, calc(100% - 10px))`, the same for `top`, and `translate(-50%, -50%)`. A rotated card's badge turns with the card, as now.
- **Placing overlay** (full view): ring action `marker` ("Place marker") for seated players on a card whose `deck` the viewer knows (`known` cards). The overlay draws the card large with a sample badge in the player's colour and initials; pointer down on the card moves the badge there (tap) and keeps following while dragging (pointer capture). Buttons Save, Cancel, Reset to corner. Save sends the action and closes the overlay; full view's swipes are suspended while placing.
- **Pure helper**: `spotFromPoint(rect, point) → {x,y}` clamped to the inner area, unit-tested.

## Risks / Trade-offs

- Hidden cards have no `deck` for the viewer → Place marker is offered only on cards whose deck the viewer knows; a deck whose cards are all hidden can be placed from any of its face-up cards.
- Two players placing at once → last save wins; both are logged.
