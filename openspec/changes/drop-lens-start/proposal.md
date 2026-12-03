# Proposal

## Why

When a player holds a dragged card over a pile, the drop lens opens with its row centred under the finger, so the insertion marker starts in the middle of the pile. Releasing right away puts the card in the middle, which looks as if the pile remembered where the player last scrubbed. A pile has a natural drop spot (its top), and the lens should start there.

## What Changes

- The drop lens opens with the spot where a quick drop would land already under the finger and marked: the top of a pile (the right end of its bottom-to-top row) and the end of a spread, column or hand (also the right end).
- Releasing the moment the lens opens drops the cards at that spot; sliding left moves the marker deeper into a pile or earlier in a spread.
- When the lens cannot shift far enough (the finger is near the screen's right edge), the marker still starts at that spot and follows the finger only once it moves.
- A pile never remembers a drop point between drags: neither an earlier scrub, an earlier fan nor an earlier lens changes where the next lens starts.

## Capabilities

### New Capabilities

### Modified Capabilities
- `card-handling`: the drop lens starts at the zone's default drop spot instead of wherever the finger sits in a centred row.

## Impact

- `client/src/deck/gestures.ts` (`openTarget`, `lensMove`, the lens index) and the `Lens` placement in `client/src/deck/DeckTable.tsx`.
- The lens e2e scenario in `e2e/deckbound-table.spec.ts`.
