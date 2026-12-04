# Design

## Context

- `useDeck.sel` is `{ zone, hs }`: one zone. `toggleCard` starts over in another zone; paint, `dragSet`, the toolbar and full view all read `sel.zone`.
- The server's `move` already takes cards from any zones (`detach` handles several sources, one undo step), but it takes one `face` for all cards, and `logMove` only sends the private "took … from your hand" notice when every card came from a single other player's zone.

## Goals / Non-Goals

**Goals:** one selection across zones and areas; one drag moves it all, with the same placement, face and privacy rules as single-zone moves.

**Non-Goals:** painting across zones in one stroke; reordering a mixed selection by hand; selecting inside a closed pile from the table (unchanged).

## Decisions

- **Selection model: an ordered list of `{ zone, h }`.** `sel` becomes `{ items: { zone: string; h: string }[] }` (insertion order kept), with helpers `selIn(zone)`, `selZones()`, `selHs()`. Keeping the zone per card (rather than deriving it from the view) keeps a card's group stable while it is selected, and the order of first appearance per zone gives the drop grouping for free. The "selections follow the cards" pruning drops items whose card left that zone.
  - Alternative: `Map<zone, h[]>` (rejected: loses the order in which zones were first picked).
- **Toggle adds across zones.** `toggleCard` only toggles the card; it never clears other zones. A brand-new selection (from empty) still turns Paint on.
- **Paint and per-zone rules read `selIn(zone)`.** A stroke in zone Z adds or erases only in Z, deciding add or erase from whether the start card is selected, exactly as now.
- **Drag set.** `dragSet` keeps its single-zone rules for unselected cards (the card, a column run, a closed pile's top). For a selected card it returns every selected card, ordered by zone groups (zones in first-picked order, each in its zone's current card order).
- **One move with per-card face.** `move` gains an optional `faces: Record<card, 'up' | 'down'>` alongside `face`; the client sets `up` for cards whose source is the player's hand when the target is not a hand. The server applies per-card faces, so one action stays one undo step and one animation.
  - Alternative: one `move` per source zone (rejected: several undo steps and several log lines for one gesture).
- **Per-owner take notices.** `logMove` groups the moved cards by source zone owner. The public log line keeps naming only what everyone could see; each other owner whose cards were taken gets their private "X took N cards (names) from your hand/zone" notice, and the announce flag is set as today whenever another player's hand is involved.
- **Toolbar.** The count reads "N selected" or "N selected in M zones". Flip and Rotate send one action with all selected cards. Reverse shows only for a one-zone selection. Flip, Rotate and Reverse hide when any selected card is in another player's zone (the server refuses those anyway).
- **Full view.** It reads `selIn(zone)` for the card's look and shows the total count; Select adds without clearing other zones.

## Risks / Trade-offs

- [Cards selected in another area are carried without being visible] -> the toolbar says how many zones are involved; the drag ghost shows the total.
- [Wider `sel` shape touches many call sites] -> helpers isolate the shape; existing single-zone tests cover the one-zone behaviour.
- [`faces` widens the action schema] -> optional and validated by Zod like `face`; old clients never send it.
