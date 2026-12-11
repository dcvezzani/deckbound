## Context

Ordinary zones open a small menu (ZoneMenu: Point out) when their header is tapped (ZoneBox, `menuable`). Overlapped columns (OverlapGroup) draw their headers as `.dk-ohead` strips handled by gestures.ts: a press there starts an overlapped-group scrub; lifting over the headers leaves that column in front (`ogFront`). A tap without movement doesn't start the scrub, so it does nothing today.

## Goals / Non-Goals

**Goals:** reach Point out for overlapped columns without changing how scrubbing along the headers works.

**Non-Goals:** pointing out a whole player's block at once; a long-press menu.

## Decisions

- **Tap once to front, again for the menu.** In gestures.ts, a press on a `.dk-ohead` that lifts without starting (a tap) sets `ogFront` to that column if it isn't in front, and otherwise sets `ogMenu` to it. Taps are told apart from scrubs exactly as now (the started threshold).
- **The menu lives with the header.** OverlapGroup renders `<ZoneMenu zone={z.id} />` inside the front column's header when `ogMenu === z.id`; ZoneMenu's own outside-press handler clears it. The header sits above its neighbours while in front, so the menu isn't covered.
- **Same rules as other zones.** Not in Edit mode (columns draw as ordinary zones there anyway) and not for spectators.

## Risks / Trade-offs

- **Discoverability** → the second tap matches what a tap on any other zone's header does, once the column is in front.
