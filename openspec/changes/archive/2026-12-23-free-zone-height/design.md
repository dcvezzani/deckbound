## Context

`FreeBody` (DeckTable.tsx) draws a free zone at `max(190px, lowest card top + 2.1 card widths, drop preview)`; card spots are `{x: fraction of width, y: units of BASE_H = 190px}`. `freeLayout.ts` clamps spots with `inside`/`shift` (sides and top only) and `zoneHeight` sizes the preview. Zone settings change through `zoneUpdate` (name, layout, width, snap, ...), permitted to the player editing the zone's area, and the zone sheet shows the Snap select for free zones.

## Decisions

- **Data:** `Zone.h?: number` (set height in BASE_H units, 0.5..FREE_Y_MAX) and `Zone.lockH?: boolean`, changed by a dedicated action `zoneHeight {zone, h?: number | null, lockH?: boolean}` (null clears), an area edit like `zoneUpdate` but undoable on its own (so other zone edits stay as they are). `zoneUpdate` drops both when the layout leaves free.
- **Height:** fit = `max(190px, lowest top + 2.1 card widths)` as today. Unlocked: `max(fit, h·190px, preview)`. Locked: `h·190px` (cards that overflow on a device with larger cards still draw; the zone doesn't grow).
- **Locking:** the client sends `{lockH: true, h: currentHeightPx / 190}` (rounded to 0.01), so the lock is at what the player sees and never cuts cards off on their screen. Unlocking sends `{lockH: false}` and keeps `h`.
- **Handle:** a `.dk-fresize` grip centred on the bottom edge, shown when unlocked and the viewer can edit zones; `role="slider"`, `aria-label="Resize Pyramid"`, aria-valuenow in px; ArrowUp/ArrowDown change by 19px (0.1 units) each, sent per key. Pointer drag sets a local height live (floor: fit), uses the board's edge auto-scroll, and sends one `zoneUpdate {h}` on release. Double-tap sends `h: null`.
- **Edge when locked:** `inside`, `shift`, `alignToZone` and `block` take an optional `maxH` (px); spots clamp to `maxH - card height`. Gestures and the Align panel pass it for a locked zone; the drop preview uses the clamped spots.
- **Log and undo:** `zoneHeight` with only `h` logs "resized Pyramid"; with `lockH` it logs "locked/unlocked the height of Pyramid". `zoneHeight` is in UNDOABLE.
- **Setups:** `SetupZone.h`, `SetupZone.lockH` (free only) recorded from the zone and passed through `PlanZone` to `addZone`. The setup editor shows a Lock height checkbox for free zones; turning it on with no `h` sets `h` to fit its spots (lowest spot + 1.4, at least 1).

## Risks / Trade-offs

- Heights are in 190px units while card size varies by device; a locked zone may clip visually on a device with larger cards. Accepted.
- Handle drags near the board's bottom compete with the auto-scroll band; the handle uses the same band on purpose.
