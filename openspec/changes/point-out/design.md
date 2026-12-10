## Context

Ephemeral messages already exist: reactions (`chat.react`, a 1 s cooldown in server/src/chat.ts) and drag presence (server/src/tables.ts `drag`), which resolves the sender's card handles to instances and re-maps them to each viewer's handles (a viewer who has no handle for a card gets none). The selection bar (`dk-selbar`) acts on the selection across zones. Piles have an action sheet (`kind: 'pile'`); other zones have no menu: tapping a header does nothing outside Edit mode. Chips, area tabs and zones are found by `data-testid="seat-…"`, the Areas nav and `data-z`.

## Goals / Non-Goals

**Goals:** show everyone which card(s) or zone a player means, on every screen.

**Non-Goals:** freehand drawing (dropped: screens lay the table out differently); saving or logging points; spectators pointing.

## Decisions

- **Protocol.** Client: `{ t: 'table.point', rid, tableId, cards?: string[] (≤ 52), zone?: string }`, one of the two. Server → others and the sender: `{ t: 'table.point', tableId, playerId, color, handles: string[], zone?: string, hand?: string }` where `hand` is the pointer's hand zone id when the pointed cards are in it.
- **Server.** In the table: refuse unless seated (NOT_SEATED); 1 s per player cooldown (SLOW_DOWN, ignored silently by the client). Resolve handles; drop cards not on the table. For each viewer, map instances to that viewer's handles (`handleOf`); a viewer with no handle for a card (hidden and renamed) gets the hand fallback. Never stored, never logged.
- **Client store.** `usePoints` (like `useReactions`): a list of `{ id, playerId, color, handles, zone?, hand?, at }`, each removed after 3 s.
- **Pulse.** Cards whose `data-h` is pointed get class `dk-point` with `--pc: color` (a ring that pulses three times over ~2.4 s via keyframes; no movement under reduced motion, a steady ring instead). One name tag (seat name on the color) beside the first visible pointed card or the zone header. A pointed zone gets `dk-point` on its section.
- **Off screen.** After render, if no pointed card/zone is visible: the card's zone (from the view) in another area → pulse that area's tab and toast "Dave points at a card in <area>" (or "at <zone> in <area>"); in another player's hand or side not shown → pulse that player's chip with the note. One's own hand: other viewers get `hand`; those viewing that side see the backs pulse (handles exist for backs in the shown hand), others pulse the chip.
- **Zone menu.** Tapping a zone header outside Edit mode opens a small popover with Point out (the first item of a menu that may grow). The pile action sheet gets a Point out button too.
- **Selection bar.** Point button next to the existing actions, for seated players; sends `cards`, then clears the selection.

## Risks / Trade-offs

- A header tap that used to do nothing now opens a menu → it is outside Edit mode only, and the menu closes on any outside press.
- A burst of points from several players at once → each is independent and fades on its own.
