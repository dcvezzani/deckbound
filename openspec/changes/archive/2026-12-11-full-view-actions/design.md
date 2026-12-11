## Context

Full view (client/src/deck/CardInfo.tsx, `FullView`) has a footer with ‹, Select (`dk-fv-select`, toggles the shared selection) and ›, and its own pointer handling for swipes on the card. Actions exist as table intents: `flip`, `rotate { by: 2 }` (a quarter turn), `show { to: 'all' }`, `peek`, and point-out's `sendPoint({ cards })`. Card rows already telescope (sizes fall off with distance from the focused card). Reduced motion is honoured with `matchMedia('(prefers-reduced-motion: reduce)')`.

## Goals / Non-Goals

**Goals:** the card's actions in full view without crowding it; Select stays one tap.

**Non-Goals:** acting on the whole selection from full view (the ring acts on the card shown); moving cards to a zone from the ring (dragging covers it).

## Decisions

- **Opening.** `pointerdown` on Select records the point; moving more than 10 px before release opens the ring and captures the pointer; a release without that is a tap (toggle selection, as today).
- **Geometry.** Centre: the Select button's centre raised by the ring's radius plus 84 px (so the lowest action sits clear of the finger that opened the ring), clamped so the ring stays inside the viewport (radius about 96 px on a phone, 120 px wider). Actions sit evenly round the circle starting at the top (Select at 12 o'clock), clockwise in a fixed order: Select, Flip, Rotate, Point, Show, Peek, Edit card; only those that apply are placed, spread evenly.
- **Which apply (pure, `dialActions(view, card)`):** Select when the card's zone can be selected (`canSelect`); Flip and Rotate when the card is not in another player's hand or per-player zone; Point for seated players; Show for a card in one's own hand that others cannot see; Peek for a face-down card the player cannot see; Edit card for one's own private card (once private-cards exists).
- **Dialling.** `angleToIndex(dx, dy, n)` maps the finger's angle from the ring's centre to the nearest slot, so the action under the finger has the focus. Focus stays on Select until the finger has moved 24 px from where the ring opened, and a dead zone of 24 px round the centre keeps the current focus. Sizes: focus 1.35, neighbours 1.15, the rest 1 (`sizeAt(distance)`), animated with a transform transition. `navigator.vibrate(8)` on focus change.
- **After release.** The ring stays; pointer events on its buttons act; a tap on the centre (`dk-dial-centre`, showing the focused label) acts on the focus; a capture-phase press outside closes it. Escape closes it. Acting closes it and keeps full view open; the view updates through the normal patch. A card flipped face down gets a fresh handle (so others cannot follow it); for a few seconds after a ring action full view follows the card's place in its zone instead of closing.
- **Look.** Select gets a dotted ring (`outline: 2px dotted` with an offset) at all times; the ring's buttons are round chips on a translucent dark disc, the centre a larger circle with the label.

## Risks / Trade-offs

- A slide on Select could be meant as a swipe to the next card → swipes belong to the card area, not the footer; the 10 px threshold only applies on the button.
- Few actions (two or three) make an odd ring → they still spread evenly round the circle; with one action (Select only) the ring does not open.
