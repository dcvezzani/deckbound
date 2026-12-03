# Proposal

## Why

Reading a card in full takes too many steps (double tap for card info, then tap for full screen), the details sheet puts a large card above what may be a long list of properties, and only one card can be looked at at a time. Players want a quick gesture into a full view that they can stay in and move through a zone's cards, switching between the whole card and a small thumbnail with its details, with that choice remembered.

## What Changes

- **Press and hold** a card without moving opens **full view** of it; sliding instead still scrubs with the large card at the top. Right-click, Info (one selected card) and Top card info also open full view.
- Full view has two modes: the **whole card** filling the screen, or a **small thumbnail with the card's details** (name, copy, description, properties, abilities, where it is). A toggle switches between them, and the mode last used is **remembered on that device** the next time full view opens.
- In full view, **swiping left or right** moves to the previous or next card in the same zone, staying in full view; hidden cards show as backs with only their position.
- A double tap no longer opens card info (it flips: see pile-and-spread-selection).

## Capabilities

### New Capabilities

(none)

### Modified Capabilities

- `card-info`: "Card info" becomes full view with two modes; "Opening card info" uses press and hold; "Full-screen card" becomes moving through a zone in full view; new requirement for the remembered mode.
- `card-handling`: "Scrub to preview" no longer previews on holding still (holding still opens full view).

## Impact

- `client/src/deck/CardInfo.tsx`: full view with whole-card and details modes, swipe navigation through the zone, remembered mode (browser storage, per device).
- `client/src/deck/gestures.ts`: holding still on a card opens full view instead of starting a preview; double tap no longer opens it.
- `client/src/deck/DeckTable.tsx`: Info and Top card info open full view.
- Tests: unit tests for zone navigation (order, hidden cards) and the remembered mode; e2e scenarios for hold to open, swiping to the next card, switching modes and the mode being remembered.
