## Context

`lensMove` sets `loupe` to the lens card nearest the finger. `dragMove` closes the lens when another target is reached (`lens: null`) but never clears `loupe`; only `endDrag` does. So a lens preview stays up for the rest of the drag.

## Decisions

- **The preview follows the hover key.** In `dragMove`, when the hover key changes and the new key is not `lens:<id>`, clear `loupe` (and when the lens closes too). `lensMove` already sets it again when the finger comes back onto the row, since it only runs for `lens:` keys.
- **The lens's zone counts as off the row.** Hovering the lens's own zone (`zone:<id>`) keeps the lens open, as now, but hides the preview: only the row picks a spot.
- No change to scrubbing without a drag, the pile fan, or full view.

## Risks

- A finger slipping a few pixels off the row hides the preview briefly. That matches what a drop would do there (no lens spot), so it is honest feedback.
