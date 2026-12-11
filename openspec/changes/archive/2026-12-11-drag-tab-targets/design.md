## Context

`DragAids` (client/src/deck/DeckTable.tsx) measures two header bands while dragging, the top line (`.dk-top`) and the tab row (`.dk-tabs`, when shown), and draws for each an "Area map" corner at both ends (`data-t="corner"`) and a scroll-up strip between them (`data-t="edge:up"`), plus a scroll-down strip at the bottom. Drop targets are found by `targetAt` (the closest `[data-t]` under the finger, overlays included); a hold calls `openTarget`, where `corner` opens the map in drag mode and `area:<id>` (used by the map's areas) switches the area. Tabs are buttons in `nav.dk-tabs` with `data-area` (move-animations).

## Goals / Non-Goals

**Goals:** fewer, truthful targets; reach another area in one hold.

**Non-Goals:** dropping cards onto a tab directly (no zone choice); changing the map itself.

## Decisions

- **Tabs as targets.** While a drag is on (`useDeck.drag`), each area tab renders `data-t="area:<id>"` and the Map tab `data-t="corner"`; the hovered one gets `.hot` (gold, like a hot zone). The nav itself renders `data-t="edge:up"`, so the gaps between tabs still scroll up. In `DragAids` the tab band gets no overlay at all (the tabs lie under the finger directly), and the top-line band gets only its scroll strip.
- **Current area.** `openTarget('area:<current>')` returns without effect (no vibration, no state change).
- **Folded header.** When the tabs are not shown, the top-line band keeps one corner, at the right end (`.dk-corner.r`), and the scroll strip covers the rest.
- **Hold time.** The existing `HOLD_MS` hold on any target.
- **After the drop.** Unchanged: `area` stays where the drag left it.

## Risks / Trade-offs

- Tabs are small on a phone → they span the row's height, and a near miss lands in the scroll strip, which is harmless.
- Many areas make the tab row scroll sideways → tabs scrolled out of view are reachable through the Map tab (or by scrolling the row first).
