## Why

Areas can already be reordered at a table, but it is hard to find. In Edit mode, "Rename or remove area" opens a sheet whose Move tab left and Move tab right buttons move the area one place per tap. The button's name doesn't mention moving, and each move means a trip into the sheet.

## What Changes

- In Edit mode, the area being edited shows ‹ and › buttons beside its tab in the Areas row. Each tap moves the tab one place left or right. A button is disabled at that end of the row.
- The Edit-mode button "Rename or remove area" becomes "Rename, move or remove area". The sheet keeps Move tab left and Move tab right.
- Moving uses the existing `areaMove` action, with the same rules: only the area's editor moves it, the move is logged, and everyone sees the new order.

## Capabilities

### New Capabilities

### Modified Capabilities

- `table-areas`: the editor can move an area's tab from the Areas row.

## Impact

- `client/src/deck/DeckTable.tsx`: ‹ › buttons beside the edited area's tab; the button's new label.
- `client/src/deck/deck.css`: arrow button style in the tab row.
- e2e tests that click "Rename or remove area".
- No server or shared changes.
