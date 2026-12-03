# Proposal

## Why

Holding a chip only handles turns, and the shared phone needs its own Switch button in an already crowded header. Everything about a player should start from their chip: one press-and-hold menu with the actions and options for that player.

## What Changes

- Holding a player chip (in either mode) opens that player's menu: see their side (or back to mine), Show their hand, Make it their turn (turn-based, with confirmation) or I'm done (own chip, own turn), and, on a shared phone, Switch the phone to that person (or, on one's own chip, choose who is playing).
- The Switch button is removed from the header.
- Tapping a chip still shows that player's side.

## Capabilities

### New Capabilities

(none)

### Modified Capabilities

- `player-views`: a new requirement for the player menu.
- `turn-modes`: "Ending a turn" and "Changing whose turn it is" go through the player menu; holding a chip in real-time mode opens the menu instead of a notice.
- `shared-phone`: "Switching in real-time mode" switches from the player menu, not a header button.

## Impact

- `client/src/deck/DeckTable.tsx`: a `PlayerMenu` sheet replaces the turn sheet; the header Switch button goes; shared-phone switching reuses `switchPerson` and the pass cover.
- Tests: e2e scenarios for the menu (view, Show, turns, Switch on a shared phone); `e2e/shared-phone.spec.ts` updated.
