# Design

## Context

Card definitions (name, description, `metadata`, `abilities`, artwork) already reach every client inside each loaded deck (`TableDeckView.defs`), and a card's identity fields are only sent to players who may see its face (see realtime-sync), so card info is a client-only feature. The previous table screen had `CardInfoSheet` (`client/src/table/Sheets.tsx`) and the deck editor exports `MetaList`, which renders copies, properties and abilities. The new screen's gestures live in `client/src/deck/gestures.ts`, where a short press without movement is a tap that toggles selection (or opens a pile's actions), and holding still starts the scrub loupe.

## Goals / Non-Goals

**Goals:**
- One card info sheet on the new table screen for visible and hidden cards, opened from the four entry points in the spec.
- A full-screen card view for artwork.

**Non-Goals:**
- Showing properties inside the scrub loupe (it stays a quick picture preview).
- Editing anything about a card from the table.

## Decisions

- **Double tap without breaking tap-to-select.** The first tap toggles selection at once (no added delay to ordinary selecting). A second tap on the same card within 300 ms and a few pixels restores the selection as it was before the first tap and opens card info. Alternative: delay every tap by 300 ms to wait for a possible second tap; rejected because it makes selecting feel slow. On a pile, the first tap's actions sheet opens after the same 300 ms wait so a double tap on a pile opens info for its top card instead.
- **Right-click.** A `contextmenu` event on a card opens card info and is prevented, so the browser menu does not appear.
- **Content.** A new `CardInfo` component in `client/src/deck/` builds on the old `CardInfoSheet`: copy number, deck name when ambiguous, description, `MetaList`, and a location line built from the zone (`zoneTitle`, position "card i of n" for shared zones). For a hidden card it renders the back and the location only. It takes the card handle, looks the card up in the live view each render, and closes itself when the card is gone.
- **Size.** The large card is `min(86vw, 320px)` wide on phones and up to 420px on wide screens, beside the text there and above it on phones. Full screen uses the largest 2.5:3.5 box that fits the viewport, on a dark backdrop.
- **Deck reference.** The existing `DeckReference` inside `DecksSheet` already meets the spec and stays reachable from Info; no change beyond verifying it.

## Risks / Trade-offs

- [A fast double tap on a hand card briefly flashes the selection highlight] → acceptable; the selection is restored before the sheet opens.
- [Large artwork loads slowly on first open] → the full-size image is only requested when card info or full screen opens.
