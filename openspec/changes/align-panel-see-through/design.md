## Context

`AlignPanel` (DeckTable.tsx) renders `.dk-align`, a fixed panel above the selection bar, outside `.dk-selbar`. The table's dark button style lives on `.dk-selbar button`; everything else falls back to the app's global `button` (cream `--panel` background) while inheriting the table's light text colour. The global `input` rule gives the Align to radios a large min-height. Full view's Card / Details toggle (`.dk-fv-modes button[aria-pressed]`) is the existing two-part toggle style.

## Decisions

- **Translucency at rest:** `.dk-align` background `rgba(10, 24, 18, 0.8)` with a light `backdrop-filter: blur(2px)` where supported (keeps labels readable over card faces); its buttons `rgba(255,255,255,0.09)` with the bar's border, radius and weight.
- **Fade while pressing:** the panel gets `data-fade` while a button is pressed and until 1000ms after the last release. CSS: `.dk-align[data-fade] { background: transparent; box-shadow: none; backdrop-filter: none }` and `.dk-align[data-fade] > * { opacity: 0.15 }`, except the pressed control, marked `data-live`, which keeps `opacity: 1` (its ancestors inside the panel get `data-live-path` so the 0.15 isn't applied to its row). Transition 150ms; `prefers-reduced-motion: reduce` sets no transition. Implemented with `onPointerDown` / `onPointerUp` / `onPointerCancel` on the panel's buttons (a shared `pressing(el)` / `released()` pair), so arrows (already pointer-driven) and click buttons fade alike. Snap switches are labels with checkboxes, not buttons, so they don't fade.
- **Align to toggle:** two buttons in a `role="radiogroup"` with `role="radio"` and `aria-checked`, styled like `.dk-fv-modes`; Each other is disabled with one card.
- **Scope:** every new rule is under `.dk-align`, so the rest of the app is unchanged.

## Risks / Trade-offs

- `backdrop-filter` costs some GPU on older phones; it is optional decoration and dropped while faded.
- A press that turns into a scroll inside the panel fades it briefly; harmless.
