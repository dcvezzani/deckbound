## Why

A dial button (full view's Select, Info's Leave table) always does the same thing on a tap, whatever was last dialled, and Info's ring does not offer the button's own action. A player who flips card after card, or opens Settings repeatedly, has to press and slide every time.

## What Changes

- Every ring includes the button's own action: Info's ring gains Leave table (full view's ring already has Select).
- While dialling, the button's label and tap action follow the focused action. Tapping an action in the ring does it, as now, and leaves the button set to it. Closing the ring by tapping outside keeps what the button shows at that moment.
- The button's action lasts until the panel or full view closes; reopening starts from Leave table or Select again.
- In full view, stepping to another card keeps the button's action; a card that does not offer it shows Select. Labels stay live (Select/Selected ✓, Show/Hide markers).
- Leave table still asks before leaving, from the button or the ring.

## Capabilities

### New Capabilities

### Modified Capabilities
- `card-info`: full view's Select button follows its ring.
- `table-play`: Info's ring includes Leave table and its button follows the ring.

## Impact

- `client/src/deck/CardDial.tsx` (`Dial`: a current action, focus starting on it, `onTap` running it), `client/src/deck/CardInfo.tsx` (full view's dial and its fallback), `client/src/deck/DeckTable.tsx` (`InfoActions`: `leave` action).
- Tests: unit tests for the current-action fallback; e2e for both dials on a phone; existing e2e that tap Select or Leave table keep passing.
