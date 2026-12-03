# Design

## Context

`CardInfoSheet` (`client/src/deck/CardInfo.tsx`) renders a sheet with a large card and details, plus a tap-to-open full-screen card. Gestures start a preview scrub after 420 ms of holding still (`PREVIEW_MS`) and open card info on a double tap.

## Goals / Non-Goals

**Goals:** one full-view screen with two modes, swipe navigation within the zone, a remembered mode, hold-still to open.

**Non-Goals:** moving between zones in full view; editing cards.

## Decisions

- **Hold still opens full view.** The pending-press timer becomes `FULL_VIEW_MS` (about 500 ms): if the finger has not moved past the slop by then, full view opens on release-free (immediately, so the finger can lift). Sliding first still scrubs. The old "hold still starts a preview" path is removed; previewing is by sliding.
- **One component, two modes.** `FullView` shows either the whole card sized to the viewport or a header row (thumbnail about 64 px wide, name, copy) above scrollable details. A segmented control "Card | Details" switches; the choice is stored in `localStorage` (`deckbound.fullView`), read in a try/catch and defaulting to Card.
- **Navigation.** The zone's cards are taken from the live view each render (so they update as play continues). Order: a pile from top to bottom; other zones in their order. Horizontal swipes (over 50 px, mostly horizontal) step the index; arrow keys do the same on desktop; the current card is followed by handle, and if it leaves the zone the view moves to the nearest remaining card or closes when the zone is empty.
- **Hidden cards.** Navigation includes cards the viewer cannot see, shown as backs with their position, so moving through a hand or pile never reveals identities.

## Risks / Trade-offs

- [Swipes conflict with browser back gestures at the screen edges] → start the swipe only from inside the card area, and ignore swipes beginning within 16 px of the screen edge.
