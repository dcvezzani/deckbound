## Why

Dragging a column run often moved only one card. A finger that slants down as it pulls (for example towards a target below the column) started a scrub, the drag's starting card drifted down the column with the finger, and the sideways pull then dragged from the last card it reached.

## What Changes

- A column scrubs only when the first movement is clearly up or down (more than twice as far vertically as sideways); a slanting first movement drags the run from the pressed card.
- While scrubbing a column, the card a sideways pull drags from stops following the finger once the finger strays more than a few pixels off the column's line. A deliberate scrub down the column followed by a sideways pull still drags from the card scrubbed to.

## Capabilities

### Modified Capabilities
- `card-handling`: Scrubbing a column (which card a pull drags from)

## Impact

- client/src/deck/gestures.ts, client/src/deck/handling.ts; unit and e2e tests.
