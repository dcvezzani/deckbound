## Why

Seven columns only fit across a phone as compact columns, with cards too small to read comfortably. Letting neighbouring columns overlap, the way a spread overlaps its cards, keeps every card's corner index visible while drawing the cards a good deal bigger.

## What Changes

- New zone setting for column zones, **Overlap with neighbouring columns**, in the Add zone and Edit sheets (next to Compact), saved with setups.
- Consecutive columns with it on form one overlapped group: each column covers the right part of the one before it, so the top-left corner of every card stays visible, and the cards are drawn larger than compact cards. Start a new row splits a group.
- A press on the group's headers or on its space without a card scrubs freely both ways until lift: across, the column under the finger telescopes open (its neighbours make room); down, its cards magnify with the loupe. This free scrub only looks, never paints. On lift the group rests as it was (open column, magnified card) until a press outside it; from there a press on a card paints and selects as in any column.
- An opened column draws its cards bigger but tightens its cascade, so its height stays about the same (never tighter than the corner index needs).
- The cards keep the usual column gestures: slide up or down to scrub (and look at buried cards in the loupe), pull sideways to drag a run, tap to select, drops and the column's own lens as now.
- Each column stays its own zone: moves, undo, selection, per-player copies and the log are unchanged. By-player rows are unchanged.

## Capabilities

### Modified Capabilities
- `table-play`: new requirement for overlapped column groups (setting and layout)
- `card-handling`: new requirement for scrubbing an overlapped group by its headers and its resting state

## Impact

- shared: `Zone.overlap` and the zone add/update actions, setups, the view.
- client: the Add zone and Edit sheets; the area's runs (`zoneRuns`) gain an overlapped group; a group component with header scrubbing, telescoping and rest; gestures for the header strip.
- Tests: reducer and setups round trip; zoneRuns; layout and gesture e2e on a phone.
