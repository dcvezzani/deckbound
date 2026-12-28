## Context

- `flyMoves` (`client/src/deck/anims.ts`) runs after the new view is drawn. For each item it either FLIPs the landed element (when it is on screen) or calls `flight(source, from, to)`, which clones the old element (`source`, as it looked before) or, without one, draws `<div class="card back"><div class="gen-back">` (the striped back).
- The new view already has each card's `CardView` (`h`, `faceUp`, `known`, `back`, identity when known) in `view.zones[].cards`, whether or not the zone renders it (a pile renders only its top card).
- Players are stored in the `players` table (`server/src/db.ts`); the `profile` socket message updates name and color; `/api/me` returns `{id, name, color}`.

## Decisions

- **Landing look**: `landingCard(view, toH)` finds the card's `CardView` in the new view. The flight renders it with the shared `CardFace` markup (static HTML, via `renderToStaticMarkup` of `CardFace`, or a small DOM builder for the two cases: a back image `<img src=/api/images/<back>/...>` / `gen-back`, and a known face cloned from the landed element when present, else the source clone when that showed the same face). A known face-up card with no on-screen element falls back to the source clone when it showed the face, else the back. No server animation changes.
- **Start look** (Flip mid-flight): the old element clone when there was one; from a stand-in, the card's back (from its landing `CardView.back`).
- **Flip mid-flight**: the flight layer holds both looks back to back (`backface-visibility: hidden`), turning `rotateY(0 → 180deg)` over the flight. When both looks are the same, no flip is drawn.
- **FLIP of landed elements** is unchanged (the landed element already shows its landing look); with Flip mid-flight and a different start look, a flight with the flip is drawn over it instead, and the landed element is hidden until the flight ends.
- **Setting**: `players.flight_look TEXT NOT NULL DEFAULT 'landing'` (`'landing' | 'flip'`). The `profile` message gains optional `flightLook`; `publicPlayer`/`/api/me` include it; the app store's `me.flightLook` feeds `flyMoves` (`opts.look`). The You sheet shows a two-option radio group "Card flights" that saves on change (toast "Card flights: Flip mid-flight").
- Back images use the same URL builder as `CardBack` so access control and caching are unchanged.

## Risks / Trade-offs

- Many flips during a big deal → the flip is one CSS transform per card; deals already stagger within about a second.
- A card whose back image has not loaded yet flies blank for a moment → the same image is already cached from the pile it came from or goes to in most cases.

## As built

- Server: migration 10 adds `players.flight_look` (default `landing`); `Players.setFlightLook`; the `profile` message takes an optional `flightLook` (`FlightLookSchema` in `shared/src/protocol.ts`) and its reply, the hello reply and `/api/me` return `flightLook`. It is not part of `PlayerPublic`, so other players never see it. The hub also updates the connection's own copy of the player. Test: `server/test/card-flight-looks.test.ts`.
- Client store: `useApp.flightLook`, set from the hello reply; `play` passes it to `flyMoves` as `opts.look`.
- `anims.ts`: `cardIn(view, h)`, `showsFace(el)`, `lookOf(card, decks)` (a small DOM builder, not React: the real back image, the front image when the viewer knows the card, the striped back only without a back image; a known card with a text or made face and no element on screen falls back to its back). Landing look: an on-screen landed card FLIPs as before, otherwise the flight carries `lookOf`. Flip mid-flight: the start look is the old element, or the card's back from a stand-in; when it differs from the landing look the flight has both sides (`.dk-flight-turn`, `backface-visibility: hidden`, `rotateY` 0→180°) and a landed card stays hidden until the flight arrives.
- You sheet (`Lobby.tsx`): "Card flights" radio group, saved on change with a toast; it reverts if saving fails.
- e2e: `e2e/card-flight-looks.spec.ts` records each flight's sides as it starts.
