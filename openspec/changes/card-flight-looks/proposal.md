## Why

When cards fly between places (Gather all cards here, Deal, Move), the flying copies are inconsistent:
- A card that was not on the viewer's screen (another player's hand, another area) flies as the generic striped back, not the back set for its card or deck.
- A card that was on the viewer's screen flies as it looked there, so the player's own face-up hand cards fly face up all the way into a face-down pile, and only the pile's top card shows its back.

## What Changes

- A flying card always uses its real back (the card's own or its deck's); the striped back only appears for a card with no back image.
- Two looks for flying cards:
  - **Landing look** (default): the card flies as it will look, for this viewer, where it lands.
  - **Flip mid-flight**: it starts as it looked where it was (or its back, from a stand-in) and flips halfway to its landing look.
- Each player chooses the look in the lobby's You sheet ("Card flights"). It is saved with the player, so it follows them across devices, and it applies on every table they view. It changes only their own screen.
- Reduced motion keeps cards from flying, as now.

## Capabilities

### New Capabilities

### Modified Capabilities
- `table-play`: flying cards use their real backs and the viewer's chosen look.
- `lobby`: a Card flights setting in the You sheet.

## Impact

- Server: `players.flight_look` column (migration), `profile` message and `/api/me` carry `flightLook`; `server/src/hub.ts`, `server/src/players.ts` (or wherever players are stored), `shared` protocol types.
- Client: `client/src/deck/anims.ts` (`flight`, `flyMoves`), the You sheet in `client/src/pages/Lobby.tsx`, the app store's `me`.
- Tests: unit tests for the look; server test for the setting; e2e for gathers and deals under both looks.
