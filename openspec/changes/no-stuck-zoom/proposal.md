## Why

On an iPhone, making a private card at the table leaves the page zoomed in, and it can't be zoomed back out. Safari zooms in when a text field or dropdown with text smaller than 16 px gets focus; back on the table, a pinch to zoom out is taken by the table's own touch gestures (scrubbing, dragging, the ring), so the zoom stays until the page is reloaded.

## What Changes

- **No zoom on focus:** on phones, every text field, text area and dropdown uses text of at least 16 px, so Safari doesn't zoom in when one is tapped. This covers the whole site, not only the card maker.
- **Reset on close:** when a sheet (the card maker, Pick from a card, and every other sheet) closes, any zoom is undone, so the page returns to 100% whatever zoomed it in.
- Pinch zoom stays allowed where the page allows it today; the table page is not locked.

## Capabilities

### New Capabilities

(none)

### Modified Capabilities

- `ui-readability`: form controls don't trigger zoom on phones, and closing a sheet resets any zoom.

## Impact

- client/src/styles.css: a phone media rule giving `input`, `select` and `textarea` at least 16 px; overrides where a smaller size is set (e.g. `.small` controls containing inputs, deck.css inputs).
- client/src/components/ui.tsx: Sheet resets zoom when it unmounts (via a small helper in client/src/lib).
- client/src/lib/zoom.ts: `resetZoom()` briefly sets the viewport meta's `maximum-scale=1`, then restores it on the next frame.
- Tests: e2e on an iPhone-sized page checking every visible input, select and textarea in the card maker, Pick from a card and the table's sheets computes to at least 16 px; a unit test for `resetZoom` restoring the meta.
