## Why

The Align tools from free-zone-arrange line cards up with each other, but players also need to move a set of cards as one block: centre a finished row in the zone, nudge it a few pixels, or change which card lies on top. Two things get in the way today: selected cards are drawn 8px higher than they really are, which makes fine placement guesswork, and a free zone is a fixed 190px tall, so there is no room to build downwards.

## What Changes

- **The selection is the group.** Grouped tools treat the selected cards as one block that keeps the cards' places relative to each other. Nothing is stored; Clear ends it.
- **Align to: Each other | Zone.** With Zone, Top, Middle, Bottom, Left, Center and Right move the selection as one block to that edge or the middle of the zone. Each other keeps today's behaviour. Align is offered for one or more selected cards in one free zone (Each other needs two).
- **Move arrows** shift the selection 1px, or one grid step when the zone snaps to the grid; holding an arrow repeats. Back-to-back moves by the same player in the same zone share one log line and one Undo.
- **Layering**: Bring to front, Level with top, Level with bottom and Send to back make the selected cards one layer (no other card between them, their own order kept): above every card, at the highest selected card's level, at the lowest selected card's level, or below every card.
- **No lift in free zones.** Selected cards in free zones stay where they are, marked by the gold outline; other layouts keep the lift.
- **Drops keep the arrangement.** Cards carried together out of one free zone land in their own arrangement (one outline each), not a cascade.
- **Free zones grow to fit.** A free zone is at least 190px tall, otherwise as tall as its lowest card plus half a card of spare room. Heights are measured in units of 190px, so existing tables keep their layout. Carrying, aligning or moving cards past the bottom grows the zone.

## Capabilities

### New Capabilities

### Modified Capabilities

- `card-handling`: Align to Zone, Move, layering, no lift in free zones, drops that keep the arrangement.
- `table-play`: free zones grow to fit their cards.

## Impact

- `shared/src/table.ts`: `pos.y` may exceed 1; `arrangeCards` gains `verb: 'moved'`; new `layerCards { cards, to: 'front' | 'top' | 'bottom' | 'back' }`.
- `shared/src/reducer.ts`: `layerCards`; nudge log lines merged; engine keeps the first snapshot across back-to-back moves for Undo.
- `client/src/deck/freeLayout.ts`: zone-relative align, nudge, height-from-cards, landing that keeps an arrangement and can extend below the bottom; unit tests.
- `client/src/deck/gestures.ts`, `client/src/deck/DeckTable.tsx`: Align panel (Align to, arrows with repeat, layering), free-zone height, preview.
- `client/src/deck/deck.css`: no lift in free zones; grown height.
