# Proposal

## Why

In full view, a player can only step one card per swipe, which makes looking through a big pile or hand slow. A slow sideways drag does nothing until the finger lifts. Players expect full view to move through cards the way scrubbing does, with momentum after a fast flick and taps on the sides.

## What Changes

- Dragging sideways in full view jogs through the zone's cards while the finger is down: one card for about every 40 px of travel, with a light vibration per step where supported.
- Releasing a fast drag continues stepping with momentum, slowing down until it stops. It stops at the zone's first or last card, or when the player touches the screen; that touch does not count as a tap.
- A light, quick swipe still steps exactly one card. A slow drag that has already moved through cards adds no extra step on release.
- In Card mode, tapping the left third of the screen shows the previous card and tapping the right third shows the next. Tapping the middle does nothing. Details mode has no tap zones, so text can be tapped and scrolled.
- Gestures that start in the 16 px strips at the screen edges are still ignored (the browser's back gesture).

## Capabilities

### New Capabilities

### Modified Capabilities
- `card-info`: full view gains jog scrubbing, momentum and tap zones for moving through a zone's cards.

## Impact

- `client/src/deck/CardInfo.tsx` (FullView pointer handling) and pure stepping helpers in `client/src/deck/handling.ts`.
- `client/src/deck/deck.css` for any momentum feedback at the ends.
- Unit tests for the helpers; the full-view e2e scenario in `e2e/deckbound-table.spec.ts`.
