## Context

The chip row (`.dk-chips` in DeckTable.tsx) maps occupied `view.seats` in seat order; the active chip gets `.turn` (gold ring) and a "turn" label. A separate `.dk-turn` bar (`data-testid="turn-bar"`) shows "Your turn" + Next or "<name>'s turn · Hold a chip to change turns". The reducer's `nextSeat` walks `seats` by `turn.direction`, skipping empty seats, wrapping around. The ▴ button sets `headerHidden`, which hides chips and area tabs but not the turn bar.

## Goals / Non-Goals

**Goals:** the row reads in turn order from the current player; the turn indicator and Next live in the chips; one row of height saved.

**Non-Goals:** a looping/infinite carousel; changing turn rules, the player menu, or drop targets; real-time ordering.

## Decisions

- **Rotation in the client.** `turnOrder(seats, active, direction)`: occupied seats starting at the active seat, stepping by `direction` with wrap-around, the same walk as `nextSeat`. Pure helper in client/src/lib with unit tests. Real-time, or no active seat: seat order.
- **Scroll reset.** When `turn.active` or `direction` changes, set the row's `scrollLeft` to 0 (smooth), so the current player is at the left edge. The user can still scroll away.
- **Next joined to the chip.** A chip is a `<button>` (hold menu, drop target), so Next can't be inside it. Render the active chip and Next as siblings in a wrapper `.dk-turnchip` styled as one pill (gold fill when mine; Next a dark segment at the right end, as in today's bar). The wrapper carries `data-testid="turn-bar"` so existing e2e hooks keep a stable target; the label "your turn"/"turn" replaces the old bar text.
- **Folded header.** When `headerHidden`, the whole row is hidden, the active chip included: the player folds the header to get the most table space. Next and the player menu come back with Show players and areas; the turn-start notification still arrives while folded.
- **Shared phone.** Next shows when `view.turn.active === view.me.seatId`, as the bar did; guest seats keep today's behaviour.
- **Hint.** "Hold a chip to change turns" moves into the active chip's `title`; the player menu is unchanged.

## Risks / Trade-offs

- Chips move on every turn change, so a player reaching for a chip may find another there. Mitigation: the reorder happens only on turn changes and is a short FLIP slide, so the movement is visible.
- Players used to seat order lose a fixed position for themselves; the "(you)" label still marks their chip.
