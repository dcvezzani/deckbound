## Context

While carrying cards, `dragMove` (client/src/deck/gestures.ts) hit-tests `data-t` targets; holding `HOLD_MS` over a `zone:` target calls `openTarget`, which opens the lens (`useDeck.lens`) for zones with other cards. The lens draws the zone's cards in a row overlay and `lensMove` places a marker; `endDrag` drops at the marker index, or at the default spot for a quick release. View scrubbing already hit-tests a column or row in place (`cardAt`) and magnifies (`fisheye`).

## Goals / Non-Goals

**Goals:** in-place drop scrubbing for columns, spreads and hands, chosen per player with a zone override; piles keep the lens.

**Non-Goals:** changing free zones, counters or quick drops; lens behaviour itself.

## Decisions

- **Data.** `Zone.drop?: 'inplace' | 'lens'` (missing = Default), through `zoneAdd` / `zoneUpdate`, setups (record, expand, apply) and the view (`drop: 'default' | 'inplace' | 'lens'`). Offered only for column and spread layouts and hands (hands have no edit sheet, so a hand follows each player's device default).
- **Device default.** localStorage `deckbound.dropMode` = `inplace | lens` (missing = lens, today's behaviour), shown in the Settings sheet's On this device box. A pure `dropMode(zone, deviceDefault)` returns `lens` for piles.
- **In-place state.** `useDeck.place: { zone: string; index: number } | null`. `openTarget` sets it instead of `lens` when the mode is in place (index = the default spot: the end). While set, `dragMove` over that zone's `zone:` target computes the index from the finger (columns: y against the cascade slots; spreads and hands: x against the row slots, skipping carried cards), fisheyes the row at the finger, sets the loupe to the card at the caret. Reaching another target clears it.
- **Caret.** One fixed gold bar drawn over the board at the drop spot (across a column, upright in a row), measured by `placeMove` from the zone's slots, so it shows the same in columns, spreads, hands and overlapped columns.
- **Drop.** `endDrag` with `place` set drops at `place.index` (the same index form the lens uses).
- **Overlapped columns.** While `place.zone` is an overlapped column, the group sets it as `ogFront` so it rises. **Collapsed hand.** The hover temp-open already opens it; the caret then shows in the row.

## Risks / Trade-offs

- A spread laid out to fit its width keeps its layout during the caret (as rows do while scrubbing); the caret sits at slot edges.
