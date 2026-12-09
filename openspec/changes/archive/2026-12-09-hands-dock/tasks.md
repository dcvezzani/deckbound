## 1. Dock

- [x] 1.1 `HandDock` takes the viewed player's hand: split into two panes (viewed left, mine right), each its own zone target; remove `OtherHand` from the board
- [x] 1.2 Focus: starts on the viewed pane, resets when the viewed seat changes; a tap in the narrow pane focuses it; holding a carried card over the narrow pane focuses it, then the lens as today
- [x] 1.3 Widths 70/30 with a transition (none under reduced motion); the row's telescoping overlaps the narrow pane's cards into a tight stack, and the caption keeps the count
- [x] 1.4 Headers: viewed pane (name, count, Watchers, Show/Hide, Back to your view), mine ("You", count, Watchers); ☺ and ▾ at the dock's right end
- [x] 1.5 Collapse folds the whole dock; carrying over either pane opens it; arrivals flash it
- [x] 1.6 Spectators: only the viewed pane, full width, with the hidden-hands note
- [x] 1.7 CSS for `.dk-dock.split` and `.dk-pane` (deck.css), phone widths checked with screenshots

## 2. Tests

- [x] 2.1 Update e2e that find another player's hand on the board
- [x] 2.2 e2e: viewing a side shows two panes (viewed left, focused) and no hand on the board; tapping mine widens it in place; Back returns to one pane; drag from mine to the viewed pane adds at the end; hold over the narrow pane focuses then opens the lens; Show/Hide in the pane; a spectator's single pane (the shared-phone switch is covered by "mine" always being `view.me`'s hand; no separate test)
- [x] 2.3 Run `npm test` and `npx playwright test --trace off`
