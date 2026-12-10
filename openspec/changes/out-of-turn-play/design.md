## Context

`checkPermission` in shared/src/reducer.ts (around line 669) lets the active player, ALWAYS_ALLOWED actions and changes confined to one's own hand through in turn-based mode, and fails the rest with NOT_YOUR_TURN. Host settings live in `TableSettings` (handView, drawCount) and change through the `settings` action, recorded and applied by setups. Cards (`CardInst`) carry face, rotation and show state but not who moved them. Seats have a color; player chips already show it.

## Goals / Non-Goals

**Goals:** play out of turn when the host allows it; see who played each card in a zone.

**Non-Goals:** asking to take a card; priority between near-simultaneous moves (the server keeps applying actions in order); badges in hands or on stacked piles.

## Decisions

- **Setting.** `TableSettings.turnRule?: 'strict'`; missing means Relaxed, so new and existing tables are Relaxed. The `settings` action takes `turnRule: 'strict' | 'relaxed'` (host only, like drawCount); relaxed is stored as missing. Logged as "Alex made turns strict" / "relaxed". The host control is a Turn rule select in table settings next to the mode, shown in both modes (it only matters in turn-based mode; the hint says so).
- **Permission.** In `checkPermission`, `s.mode !== 'turn' || s.settings.turnRule !== 'strict' || ALWAYS_ALLOWED... || active` passes. `endTurn` stays the active player's own (Next / I'm done).
- **Who moved it.** `CardInst.by?: string` (seat id). Set in the shared move path whenever a card lands in a zone different from its source and the actor is seated; cleared (deleted) by deal, applySetup, shuffle, gather/reset and when a card enters a hand. A move within the same zone (reorder) keeps it. Spectators cannot move cards, so `by` is always a seat.
- **Projection.** `CardView.by` is sent for cards whose zone is not a hand. It reveals only a seat id, which is public (moves are logged), so face-down cards may carry it.
- **Badge.** Rendered by the card component when `card.by && card.by !== view.me.seatId` and the zone is not a hand or a stacked pile (piles show only the top card; the badge would mislead): a small circle at the card's top-left with the seat's initials (first letter of each of up to two words of the seat name) on the seat color, with contrasting text. Hidden at very small card widths (< 36 px). The full-view and loupe show it too.
- **Setups.** `turnRule?: 'strict'` in `SetupContentSchema`; `recordSetup` records it when strict; the plan carries it; `applySetup` sets the setting (missing → relaxed). The setup editor gets a Turn rule select beside Draw count.

## Risks / Trade-offs

- Existing turn-based tables become Relaxed without asking → the host can switch back; tables are short-lived.
- Badges add visual noise on busy zones → small, top-left, and never on one's own cards.
- A seat whose player left keeps their color and name on badges until the cards move → acceptable: it still says who played them.
