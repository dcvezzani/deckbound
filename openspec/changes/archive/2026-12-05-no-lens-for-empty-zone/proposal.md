## Why

Holding dragged cards over an empty zone opens a drop lens with no cards and a single marker. There is only one place the cards can go, so the lens offers no choice, and its large box covers the zones around it (on a phone, often the zones the player is heading for).

## What Changes

- A lens opens only over a zone that holds cards other than the ones being carried. Over an empty zone, a hold gives the light vibration and the zone stays highlighted; releasing drops the cards into it as its first cards.
- Zones with cards behave as now.

## Capabilities

### Modified Capabilities
- `card-handling`: Hold to open a lens (only where there is a spot to choose)

## Impact

- client/src/deck/gestures.ts (openTarget); an e2e check.
