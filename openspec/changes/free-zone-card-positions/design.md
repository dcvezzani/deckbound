## Context

Free-zone spots live in `Zone.pos[cardId] = {x, y}` (x a fraction of the width, y in 190px units, up to `FREE_Y_MAX`), card order is stacking order, and the client computes landing spots in `freeLayout.ts` (`leadSpot`, `snap`, `cascade`, `block`) from the zone box and card size, sending them as `positions` with the move. Setups record `spots` for free zones (setup-free-zone-spots) and `applySetup` places dealt cards on them. Zone height and lock (free-zone-height) use a dedicated undoable `zoneHeight` action.

## Decisions

- **Data:** `Zone.slots?: {x, y}[]` (same units as `pos`, at most 520) and `Zone.slotSnap?: false` (missing = on). A dedicated `zoneSlots {zone, slots: {x,y}[] | null, slotSnap?: boolean}` action, an area edit, undoable; `slots` from the client's current `pos` in card order ("Use current spots") or null ("Clear"). Logs: "set N card positions in Pyramid", "cleared the card positions in Pyramid", "turned position snapping on/off in Pyramid". Per-player copies share them. `zoneUpdate` drops both when the layout leaves free.
- **Open positions (for outlines):** a position is filled when some card's spot in the zone is within 2px-equivalent (0.005 of the width and 0.02 units) of it; computed on the client from `zone.cards`' x/y.
- **Outlines:** `FreeBody` draws open positions as `.dk-fpos` boxes (card size, dashed, 25% opacity) under the cards.
- **Snapping:** `snapToSlots(lead, n, slots, box, card)` in `freeLayout.ts`: the position nearest the lead spot within `card.w / 3` (pixels), filled or not, takes the lead; card i takes position `start + i` in the recorded order (filled positions are not skipped, so a group drop is predictable); cards past the end of the list cascade from the last position. Applied before the zone's Snap in the gesture's free-drop computation; the preview shows the result. Block drags (cards from the same free zone, keeping their shape) snap only the lead and shift the block by the same offset.
- **Stacks:** a card dropped on a filled position lands on top (the zone's order is its stacking order, and a move puts the card last). The position still counts as filled; no extra marker.
- **Setups:** `SetupZone.slots`, `SetupZone.slotSnap` recorded and planned; `applySetup` fills `slots`, then `spots`, then the fan-out.
- **Edit sheet:** buttons "Use current spots as card positions" (disabled with no cards) and "Clear card positions" (disabled with none) send at once; the "Snap to card positions" checkbox is shown when the zone has positions and saved with the sheet.

## Risks / Trade-offs

- Positions are in the same mixed units as spots, so a layout recorded on one screen width looks the same shape only as far as spots do today.
- 520 positions is generous; a zone with more cards records the first 520.
