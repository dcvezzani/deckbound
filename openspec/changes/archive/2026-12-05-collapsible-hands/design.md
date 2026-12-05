## Context

The hand dock (`.dk-dock` in client/src/deck/DeckTable.tsx) is a fixed section under the board: a header (name, count, watchers, "Back to your view" while viewing another player) and a `CardRowView` sized for 64 px cards (76 px from 900 px wide). On a 375 x 740 phone it takes about 145 px. Table settings (`TableSettings` in shared/src/table.ts) change through the host-only `settings` action. Applying a setup keeps table settings today.

## Goals / Non-Goals

**Goals:** fold the hand away to a thin bar per player, with a table default carried by setups; keep the hand a drop target with its lens; show arrivals.

**Non-Goals:** hiding the hand entirely; changing other players' hand rows or chips; collapsing other zones (zones already have compact).

## Decisions

- **Data.** `TableSettings.handView: 'open' | 'collapsed' | 'auto'` (default `open`), set by the host through `settings` (`handView` optional field, Zod enum). Projected in the view's settings. A setup content gains optional `handView`; `recordSetup` records it; applying a setup sets it (`open` when absent). This is the one table setting a setup sets; the requirement says so.
- **Player choice.** Stored in localStorage under a per-table key (`deckbound.handView.<tableId>`), value `default | open | collapsed | auto`, read in a try/catch (falls back to the table default). The effective view = the player's choice unless `default`.
- **Collapsed state.** Effective view `collapsed`, or `auto` with no cards, gives a collapsed hand unless a temporary open is active. The chevron toggles a manual state for the moment: from a collapsed view it opens until the chevron is tapped again or a press lands outside the dock, from an open view it collapses until tapped again. (Choosing a view in "My hand" sets the lasting choice.)
- **Bar.** The dock keeps its `data-z` / `data-t` and `aria-label="Your hand"`; collapsed it renders only the header row (about 32 px) with the chevron button (`aria-label="Open your hand"` / "Collapse your hand"), and no card row.
- **Hover to open while carrying.** While a drag hovers `zone:<hand>` over a collapsed dock, it renders open (temporary open). The dock opening moves the board's bottom edge; the drop lens opens over the hand row as today. Leaving the hand or dropping ends the temporary open.
- **Arrivals.** When the hand's card count rises while it shows collapsed, and not within 1.5 s of a drag of mine ending on it, it opens for 2.5 s (timer reset by further arrivals); a press inside the dock during that time keeps it open until a press outside.
- **Settings sheet.** "Hand view (table default)" select for the host; "My hand" select for every seated player (Table default, Open, Collapsed, Collapse when empty).

## Risks / Trade-offs

- The board's height changes when the dock opens or folds; a drag in progress keeps working because drop targets are hit-tested at the finger each move.
- localStorage can be unavailable; then players follow the table default.
- **Folding the header (added after first use).** A button on the top line ("Hide players and areas" / "Show players and areas", ▴/▾) folds away the chips row and the area tabs; stored like the hand choice under `deckbound.header.<tableId>`. The top line, turn bar and banners stay, so turns and editing remain visible; areas can still be switched by swiping the board.
