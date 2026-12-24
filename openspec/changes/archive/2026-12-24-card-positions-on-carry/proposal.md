## Why

A free zone with card positions always draws a dashed outline at every open position. During play, a pyramid's 28 outlines crowd the zone behind the cards and make it look busy.

## What Changes

- Open card positions show as faint outlines only while the area is being edited, or while the player is carrying cards over that zone (fading in on entering it and out on leaving or dropping). At rest during play, they are hidden.
- Snapping to positions, the landing outline, and recording or clearing positions are unchanged.

## Capabilities

### New Capabilities

### Modified Capabilities

- `card-handling`: Card positions in free zones: when open positions are outlined.

## Impact

- `client/src/deck/DeckTable.tsx` (`FreeBody`): draw open positions only in Edit mode or while a carry hovers the zone.
- `client/src/deck/deck.css`: a short fade.
- e2e: the card-positions and zone-library checks look for outlines in Edit mode or during a carry; a new check that they are hidden at rest.
