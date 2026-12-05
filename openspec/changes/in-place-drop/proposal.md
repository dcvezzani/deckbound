## Why

Looking through a column means sliding up and down in place, but dropping into it means holding, then sliding sideways in a separate lens row. For zones whose cards are already on show (columns, spreads, hands), the lens is a detour; it stays essential for piles, whose cards are hidden.

## What Changes

- A new drop mode, **In place**: after the same half-second hold over a column, spread or hand, a gold caret appears in the zone itself and follows the finger (up and down a column, along a spread or hand), with the cards near it magnified and the large card showing the card at the caret. Releasing drops the cards at the caret.
- The existing lens stays as the **Lens** mode, and piles always use it.
- A personal default on this device (In place or Lens), next to the large card setting.
- A zone setting, **Drop spot** (Default, In place, Lens), for columns, spreads and hands, shared with everyone and saved with setups; Default follows each player's own default.
- Unchanged in both modes: a quick release lands at the end; releasing before the finger moves after the hold drops at the default spot; no lens or caret over an empty zone; moving to another target ends it. An overlapped column rises above its neighbours while its caret is shown; a collapsed hand opens first.

## Capabilities

### Modified Capabilities
- `card-handling`: new requirement for dropping in place and choosing the drop mode
- `table-play`: new requirement for the zone's Drop spot setting

## Impact

- shared: `Zone.drop?: 'inplace' | 'lens'` through `zoneAdd` / `zoneUpdate`, the view and setups.
- client: the device default (localStorage) in the Settings sheet; Drop spot in the Add zone and Edit sheets; the in-place caret, hit-testing and drop in gestures; the caret drawn in column, spread and hand rows.
- Tests: reducer and setups round trip; unit tests for the effective mode and the caret position; e2e on a phone.
