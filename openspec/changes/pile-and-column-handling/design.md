# Design

## Context

`client/src/deck/gestures.ts` classifies a press: rows (spread, hand) scrub sideways and drag when pulled up; piles, columns and free zones drag on any movement; a tap on a pile opens its actions. The drop lens (`lensMove`) already lays out a zone's cards around the finger with magnification. Server actions already support moving any set of cards (`move`), flipping any visible set (`flip`), and selection-based drags.

## Goals / Non-Goals

**Goals:**
- One fan component reused for the pile view (pinned, selectable) and for magnification while scrubbing rows.
- Column gestures that mirror rows rotated: slide along to scrub, pull away to drag.

**Non-Goals:**
- Fanning free zones (cards are already laid out).
- Server changes.

## Decisions

- **Pinned pile fan in the zone, not an overlay.** The pile's zone widens to a full row while its fan is open (UI state `openPile`), rendering the pile's cards as a row reversed (bottom to top). It reuses the row renderer so tap, scrub, paint and pull-up work unchanged. Alternative: a floating overlay like the drop lens; rejected because pinned overlays cover other zones and complicate hit-testing of drops.
- **Fan index mapping.** Displayed index `i` maps to pile index `n - 1 - i` (pile index 0 is the top); a single helper is shared by the fan, the drop lens and selection order, with a unit test.
- **Magnification by transform only.** While scrubbing, cards in the scrubbed row get a scale based on distance from the finger (same curve as the drop lens), applied with `transform` so layout and hit-testing do not shift. Reduced motion turns the effect off.
- **Column gesture axis.** For columns the scrub axis is vertical and the drag trigger is a sideways pull over the same threshold as rows (45 px). A press that moves mostly vertically scrubs; mostly horizontally drags.
- **Column runs.** On drag start in a column, an unselected pressed card at column index `k` carries `cards.slice(k)`; a selected card carries the selection. The rule lives in a pure helper with a unit test.
- **Select all.** Sets the selection to every card of the pile and opens its fan, so the existing selection drag moves them in pile order. **Flip top card** sends `flip` for `cards[0]`.

## Risks / Trade-offs

- [Large piles make a dense fan] → the fan overlaps cards to fit the row (like spreads) and magnification makes individual cards readable under the finger.
- [Vertical scrub in columns competes with page scrolling] → columns already capture touch (`touch-action: none`); scrolling stays available outside cards and by edge-scroll while dragging.
