## Why

While dragging, the large preview (loupe) from a drop lens stays on screen after the finger leaves the lens, and even after the lens closes, until the drop. It sits in the middle of the screen and hides the zones the player is looking for to drop on.

## What Changes

- The preview shows only while the finger is on the lens's row of cards. It hides as soon as the finger leaves the row, also while the lens stays open as the finger crosses empty table, and comes back when the finger returns to the row.
- Closing the lens (reaching another target) always clears the preview.
- Scrubbing without carrying cards is unchanged.

## Capabilities

### Modified Capabilities
- `card-handling`: Hold to open a lens (when the preview shows)

## Impact

- client/src/deck/gestures.ts (dragMove, lensMove); an e2e check.
