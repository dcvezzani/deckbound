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
