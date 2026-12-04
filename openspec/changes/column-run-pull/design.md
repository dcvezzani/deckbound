## Context

Columns scrub up and down and are pulled sideways to drag. The drag started from `p.cur`, the card under the finger at the moment the sideways pull passed 45 px. A slanting pull moved down the column while building up that sideways distance, so the run started low, often at the last card.

## Decisions

- **Stricter scrub start** (`columnScrubs(dx, dy)`: |dy| > 2|dx| at the 8 px slop). Anything flatter drags the run from the pressed card at once.
- **Anchor card**: each card press keeps `anchor`. While scrubbing a column, `anchor` follows `p.cur` only while the finger is within `COLUMN_LINE` (12 px) sideways of where it pressed. A pull drags from `anchor`. A straight scrub then pull still chooses the card scrubbed to; the slanting part of a pull no longer moves it.

## Risks

- A finger that wanders more than 12 px sideways mid-scrub freezes the anchor until it comes back; the pull then starts from the last card on the line, which is still near the finger.
