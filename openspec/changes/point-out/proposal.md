## Why

Talking about the table ("this card is a really good one", "look at the discard pile") has no way to show which card or zone is meant. Freehand drawing was considered, but screens lay the table out differently (zones wrap, rows squeeze, players scroll and view different areas), so a stroke would land on the wrong card elsewhere. Pointing at cards and zones themselves lands on the right thing on every screen.

## What Changes

- **Point at cards:** with cards selected (in any zones), a **Point** button in the selection bar makes those cards pulse for everyone for about 3 seconds, with a ring in the pointer's seat color and their name near the first card; the selection clears.
- **Point at a zone:** **Point out** in a zone's menu (a pile's action sheet; for other zones, a small menu opened by tapping the zone's header) makes the zone's border pulse the same way.
- **Off screen:** a viewer who cannot see the card or zone sees the area's tab or the owning player's chip pulse, with a short note ("Dave points at a card in Public").
- **Private hands:** pointing at cards in one's own hand pulses them (as backs) only for players viewing that side; everyone else sees the pointer's chip pulse. Faces are never revealed.
- Not saved, not logged; seated players only; at most one point a second.

## Capabilities

### New Capabilities

### Modified Capabilities
- `table-play`: players can point out cards and zones to everyone.

## Impact

- shared/src/protocol.ts: client message `table.point { rid, tableId, cards?: string[], zone?: string }` and server message `table.point { tableId, playerId, color, handles, zone? }`.
- server: validate (seated, cooldown 1 s, cards resolve), translate card handles for each viewer (as drag presence does), broadcast; never stored.
- client: Point in the selection bar; Point out in the pile sheet and a header menu for other zones; the pulse, name and off-screen fallbacks (client/src/deck).
