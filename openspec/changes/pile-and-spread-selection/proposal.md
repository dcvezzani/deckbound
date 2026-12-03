# Proposal

## Why

Large piles and spreads are hard to select from: 52 cards across a phone leave about 6 px per card, so magnification helps the eye but not the finger, and painting has no room to work. While cards are selected, every scrub paints, so there is no way to look for a card without changing the selection. The large card view at the top covers fans that open near the top. The selection toolbar takes its own row, pushing the hand down while the player is using it. Piles cannot be turned all face down (or up) in one step, and a double tap on a pile opens card info instead of flipping the top card.

## What Changes

- **Telescoping focus:** scrubbing a spread, a hand or a pile's fan spreads the cards around the finger apart (with room on both sides) and compresses the far ones; when the finger lifts, the last card stays in focus with that spacing, so it and its neighbours can be tapped precisely. A new scrub, or a tap outside, moves or clears the focus.
- **Rows for big piles:** a pile's fan with more than 20 cards wraps into rows of up to 13, read bottom to top, left to right; each row telescopes the same way.
- **Paint or just look while selecting:** while cards are selected, a Paint toggle in the selection toolbar chooses whether a scrub paints the selection (on, the default) or only telescopes and magnifies so a card can then be tapped (off).
- **The large card avoids the cards:** the large card view goes on whichever side of the scrubbed row has more room, and shrinks to fit.
- **The toolbar never moves the hand:** while cards are selected, the selection toolbar replaces the bottom tabs (Room, Lobby, …) at the same height; the tabs return when the selection clears.
- **All face down / All face up** in a pile's actions.
- **Double tap flips:** a double tap on a pile flips its top card; on another card it flips that card where the player may flip it.

## Capabilities

### New Capabilities

(none)

### Modified Capabilities

- `card-handling`: "Paint selection" gains the Paint toggle; "Looking through a pile" gains rows; new requirements for telescoping focus, where the large card goes, and double tap.
- `table-play`: "Pile actions" gains All face down and All face up; "Selected-card actions" puts the toolbar in place of the bottom tabs, with the Paint toggle.

## Impact

- `client/src/deck/gestures.ts`, `client/src/deck/handling.ts`: telescoping layout and hit-testing from it; pinned focus; Paint toggle; double tap flips.
- `client/src/deck/DeckTable.tsx`, `client/src/deck/deck.css`: rows in the pile fan; loupe placement; toolbar in the bottom-tabs row; pile actions.
- No server change: `flipZone` already takes a face, and `flip` exists.
- Ordering: card info's double tap moves to full view's press and hold in `card-full-view`; apply both together.
- Tests: unit tests for the telescoping layout and row wrapping; e2e scenarios for painting and for selecting without painting in a 52-card fan, the hand not moving when a card is selected, All face down, and double tap flipping a pile's top card.
