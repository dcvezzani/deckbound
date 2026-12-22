## Why

Free zones let players place cards anywhere, but lining cards up (a pyramid, a row of tableau cards) is fiddly by hand. The drop spot is also hard to judge: the carried card is drawn above and left of the finger, but the landing spot uses a different offset, so cards land somewhere other than where they appear, and can hang over the zone's bottom or right edge.

## What Changes

- **Align tools**: with two or more selected cards all in one free zone, the selection bar shows **Align**, which opens a panel: Top, Middle, Bottom, Left, Center, Right, Space across, Space down. Alignment is relative to the selected cards (e.g. Top moves them to the highest one's top; Center to the midpoint of their spread). Space keeps the two end cards and evens the gaps between the rest. One action and one log line per use.
- **Landing matches the carried card**: in a free zone, cards land where the carried card is drawn, kept fully inside the zone.
- **Drop preview**: while carrying over a free zone, a dashed outline shows each card's landing spot (including the cascade for several cards).
- **Snapping**: landing spots snap to nearby cards (edges and centers line up, or edges touch) with a guide line, and optionally to a half-card grid shown as faint dots. Card snapping wins over the grid.
- **Snap setting**: free zones get a shared Snap setting (Default, Off, Cards, Cards and grid), offered when adding or editing the zone and saved with setups. Default follows each player's own Snap to cards (on by default) and Snap to grid (off by default) switches, remembered on their device and shown in the Align panel and in Settings.

## Capabilities

### New Capabilities

### Modified Capabilities

- `card-handling`: free-zone landing spot, drop preview, snapping, Align tools.
- `table-play`: the Snap setting on free zones.

## Impact

- `shared/src/table.ts`, `shared/src/setups.ts`: `Zone.snap`, `arrangeCards` action, zone add/edit and setup fields.
- `shared/src/reducer.ts`: `arrangeCards` case; free-zone positions clamped by the caller.
- New pure helper `client/src/deck/freeLayout.ts` (landing spot, snapping, alignment math) with unit tests.
- `client/src/deck/gestures.ts`: free-zone drop uses the helper; preview state.
- `client/src/deck/DeckTable.tsx`: preview outlines, guide lines, grid dots, Align bar action and panel.
- `client/src/table/Sheets.tsx`, `client/src/pages/Setups.tsx`: Snap setting; Settings device switches.
- New `client/src/lib/snapPrefs.ts` (like `dropPrefs.ts`).
- `client/src/deck/deck.css`.
