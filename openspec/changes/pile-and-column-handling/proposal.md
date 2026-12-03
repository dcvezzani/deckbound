# Proposal

## Why

On the new table, piles can only give up their top card: a player cannot look through a pile, select or flip cards in it, or move the whole pile, short of feigning a drop to open the drop lens. Scrubbing a spread to view shows the loupe but not the fisheye that the drop lens has. In columns, cards can only be picked one at a time and a solitaire-style run (a card and everything on top of it) cannot be moved.

## What Changes

- Scrubbing a pile fans it out in place as a temporary spread (bottom to top), and the fan stays open after the finger lifts, so its cards can be previewed, tapped to select, painted, pulled out, or flipped with the selection toolbar. Tapping elsewhere or the fan's close button folds it back.
- Scrubbing any row to view (spread, hand, open pile fan) magnifies the cards near the finger, like the drop lens.
- A pile's actions gain Select all (which opens the fan with every card selected, so dragging moves the whole pile, or part of it after deselecting some) and Flip top card.
- Columns: sliding along a column (up and down) previews and paints the selection; pulling a card sideways drags it. Dragging an unselected card in a column carries it with every card cascaded on top of it (a solitaire run); a selection carries just the selection.

## Capabilities

### New Capabilities

(none)

### Modified Capabilities

- `card-handling`: new requirements for the pile fan, magnifying while scrubbing, and column scrubbing and runs.
- `table-play`: a new requirement for the quick pile actions Select all and Flip top card.

## Impact

- `client/src/deck/gestures.ts`: pile and column scrub paths, the pinned pile fan, column runs, magnification while scrubbing.
- `client/src/deck/DeckTable.tsx`, `client/src/deck/deck.css`: the fan overlay in the pile's zone, magnified rows, Select all and Flip top card in the pile sheet.
- No server change: moves of any card set, `flip` and selection-based drags already exist.
- Tests: client unit tests for the column run and fan index mapping; e2e scenarios for looking through a pile, flipping a card in it, moving a whole pile, and moving a column run.
