## Context

The viewport meta is `width=device-width, initial-scale=1, viewport-fit=cover` (no maximum-scale), so iOS Safari zooms in on focusing a form control whose computed font size is under 16 px and leaves the zoom after blur. Form controls inherit `font: inherit`; several places set smaller sizes (`.small` buttons at 14 px, deck.css at 12–14 px, labels). Sheets render through `Sheet` (client/src/components/ui.tsx). The deck table's touch-action rules and gestures leave little room for a pinch-out.

## Goals / Non-Goals

**Goals:** focusing a field never zooms; any zoom ends when a sheet closes.

**Non-Goals:** disabling pinch zoom (an accessibility need); restyling controls beyond their font size.

## Decisions

- **16 px floor, phones only.** `@media (max-width: 700px) { input, select, textarea { font-size: max(16px, 1em) } }` placed last in styles.css (deck.css is imported after it, so its input rules get the same floor in a matching rule). Range, checkbox and colour inputs don't trigger zoom but are harmless under the rule.
- **Reset by toggling the viewport.** `resetZoom()` adds `maximum-scale=1` to the viewport meta and restores the original content on the next animation frame; iOS snaps back to scale 1 when the maximum drops, and pinch zoom works again once restored. It does nothing where `visualViewport.scale` is already 1.
- **When.** `Sheet` calls `resetZoom()` in its unmount cleanup, which covers the card maker, the picker and every other sheet; a blur on a field doesn't reset (the player may still be typing in the sheet).
- **Verifying.** Safari's zoom can't be driven from the e2e browser, so the e2e test checks the cause (every visible control's computed font size ≥ 16 px at 375 px wide) and a unit test checks the meta toggling.

## Risks / Trade-offs

- **Larger text in some dense controls on phones** (the draw-count field, small selects) → 16 px is the platform's own threshold; layouts are checked in the e2e screenshots of those sheets.
- **The reset toggle on browsers that ignore maximum-scale** → nothing happens, which is no worse than today.
