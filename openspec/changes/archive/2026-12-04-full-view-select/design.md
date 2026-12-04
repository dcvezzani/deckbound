# Design

## Context

`FullView` (`client/src/deck/CardInfo.tsx`) runs one pointer state machine: a press that moves under 10 px and was not consumed by stopping momentum is a tap; in Card mode the left and right thirds (top and bottom for a column) step, and the middle third does nothing. The table's selection lives in `useDeck.sel { zone, hs }`; `tapCard` in `gestures.ts` toggles a card, starts a new selection in another zone (turning Paint back on), and refuses cards the player may not handle (`canHandle`).

## Goals / Non-Goals

**Goals:** select from full view with the table's own rules; no change to how full view navigates.

**Non-Goals:** flipping or other selection actions inside full view (the toolbar does them after closing); painting in full view.

## Decisions

- **One toggle for the table and full view.** Extract the selection part of `tapCard` (zone check, `canHandle`, toggle, new-selection Paint reset) into an exported `toggleCard(zoneId, h)` that both call, so full view cannot drift from the table's rules. Double-tap handling stays in `tapCard`.
- **The middle-third tap reuses the existing tap branch.** In the pointer-up tap branch, the third that did nothing now calls `toggleCard`. Jogs, flicks and consumed presses never reach that branch, so navigation is untouched by construction.
- **The button sits in the nav row.** `.dk-fv-nav` becomes three controls: previous, Select, next. Select uses `aria-pressed` and the gold pressed style used by the Paint toggle; its label is "Select" or "Selected ✓". It is hidden for cards the player may not select, so it never does nothing.
- **Selected look.** The full card gets the table's selected outline plus a corner check mark; the count ("2 selected") shows under the nav row while anything in the zone is selected.
- **Alternative considered:** tap anywhere on the card to select and drop side-tap stepping (rejected by the player: navigation must not change).

## Risks / Trade-offs

- [Tapping the middle to "just look" now selects] -> the card shows the outline and check at once, and a second tap undoes it.
- [The selection toolbar is hidden under full view] -> the count in full view shows what is selected; the toolbar is there on close.
